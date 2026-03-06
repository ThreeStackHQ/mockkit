import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getDb } from '@/lib/db/client'
import { mockServers, webhookConfigs } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { z } from 'zod'

const updateWebhookSchema = z.object({
  url: z.string().url().optional(),
  secret: z.string().min(8).optional(),
  isActive: z.boolean().optional(),
})

async function verifyOwnership(
  serverId: string,
  workspaceId: string,
  webhookId: string
) {
  const db = getDb()
  const server = await db.query.mockServers.findFirst({
    where: and(eq(mockServers.id, serverId), eq(mockServers.workspaceId, workspaceId)),
  })
  if (!server) return null

  const hook = await db.query.webhookConfigs.findFirst({
    where: and(eq(webhookConfigs.id, webhookId), eq(webhookConfigs.serverId, serverId)),
  })
  return hook ?? null
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; webhookId: string }> }
) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, webhookId } = await params
  const hook = await verifyOwnership(id, session.user.workspaceId, webhookId)
  if (!hook) {
    return NextResponse.json({ error: 'Webhook not found' }, { status: 404 })
  }

  // Return without secret
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { secret: _secret, ...safeHook } = hook
  return NextResponse.json({ webhook: safeHook })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; webhookId: string }> }
) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, webhookId } = await params
  const existing = await verifyOwnership(id, session.user.workspaceId, webhookId)
  if (!existing) {
    return NextResponse.json({ error: 'Webhook not found' }, { status: 404 })
  }

  const body = await req.json().catch(() => ({}))
  const parsed = updateWebhookSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const db = getDb()
  const updates: Partial<typeof webhookConfigs.$inferInsert> = {}
  if (parsed.data.url !== undefined) updates.url = parsed.data.url
  if (parsed.data.secret !== undefined) updates.secret = parsed.data.secret
  if (parsed.data.isActive !== undefined) updates.isActive = parsed.data.isActive

  const [updated] = await db
    .update(webhookConfigs)
    .set(updates)
    .where(eq(webhookConfigs.id, webhookId))
    .returning({
      id: webhookConfigs.id,
      serverId: webhookConfigs.serverId,
      url: webhookConfigs.url,
      isActive: webhookConfigs.isActive,
      createdAt: webhookConfigs.createdAt,
    })

  return NextResponse.json({ webhook: updated })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; webhookId: string }> }
) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, webhookId } = await params
  const existing = await verifyOwnership(id, session.user.workspaceId, webhookId)
  if (!existing) {
    return NextResponse.json({ error: 'Webhook not found' }, { status: 404 })
  }

  const db = getDb()
  await db.delete(webhookConfigs).where(eq(webhookConfigs.id, webhookId))

  return NextResponse.json({ success: true })
}
