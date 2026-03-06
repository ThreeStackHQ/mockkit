import { createHmac } from 'crypto'
import { getDb } from '@/lib/db/client'
import { webhookConfigs, webhookDeliveries, requestLogs } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

type RequestLogRow = typeof requestLogs.$inferSelect

async function deliverWebhook(
  webhook: typeof webhookConfigs.$inferSelect,
  payload: string,
  signature: string,
  requestLogId: string | null
): Promise<void> {
  const db = getDb()

  // Insert delivery record
  const [delivery] = await db
    .insert(webhookDeliveries)
    .values({
      webhookId: webhook.id,
      requestLogId,
      status: 'pending',
      attempts: 0,
    })
    .returning()

  const delays = [1000, 2000, 4000]
  let lastError: string | null = null
  let lastStatus: number | null = null

  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, delays[attempt - 1]))
    }

    try {
      const response = await fetch(webhook.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-MockKit-Signature': `sha256=${signature}`,
          'User-Agent': 'MockKit-Webhooks/1.0',
        },
        body: payload,
      })

      lastStatus = response.status

      if (response.ok) {
        await db
          .update(webhookDeliveries)
          .set({
            status: 'delivered',
            attempts: attempt + 1,
            lastAttemptAt: new Date(),
            responseStatus: response.status,
            error: null,
          })
          .where(eq(webhookDeliveries.id, delivery.id))
        return
      }

      lastError = `HTTP ${response.status}`
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err)
    }
  }

  // All attempts failed
  await db
    .update(webhookDeliveries)
    .set({
      status: 'failed',
      attempts: 3,
      lastAttemptAt: new Date(),
      responseStatus: lastStatus,
      error: lastError,
    })
    .where(eq(webhookDeliveries.id, delivery.id))
}

export async function fireWebhooks(serverId: string, requestLog: RequestLogRow): Promise<void> {
  const db = getDb()

  const hooks = await db.query.webhookConfigs.findMany({
    where: eq(webhookConfigs.serverId, serverId),
  })

  const activeHooks = hooks.filter((h) => h.isActive)
  if (activeHooks.length === 0) return

  const payload = JSON.stringify({
    event: 'request.received',
    serverId,
    requestId: requestLog.id,
    method: requestLog.method,
    path: requestLog.path,
    status: requestLog.responseStatus,
    timestamp: requestLog.createdAt?.toISOString() ?? new Date().toISOString(),
  })

  await Promise.allSettled(
    activeHooks.map((hook) => {
      const signature = createHmac('sha256', hook.secret).update(payload).digest('hex')
      return deliverWebhook(hook, payload, signature, requestLog.id)
    })
  )
}
