import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getDb } from '@/lib/db/client'
import { mockServers, webhookConfigs } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { z } from 'zod'

const createWebhookSchema = z.object({
  url: z.string().url(),
  secret: z.string().min(8),
})

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const db = getDb()

  const server = await db.query.mockServers.findFirst({
    where: and(eq(mockServers.id, id), eq(mockServers.workspaceId, session.user.workspaceId)),
  })
  if (!server) {
    return NextResponse.json({ error: 'Server not found' }, { status: 404 })
  }

  const hooks = await db.query.webhookConfigs.findMany({
    where: eq(webhookConfigs.serverId, id),
    columns: {
      id: true,
      serverId: true,
      url: true,
      isActive: true,
      createdAt: true,
      // secret NOT included
    },
  })

  return NextResponse.json({ webhooks: hooks })
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const db = getDb()

  const server = await db.query.mockServers.findFirst({
    where: and(eq(mockServers.id, id), eq(mockServers.workspaceId, session.user.workspaceId)),
  })
  if (!server) {
    return NextResponse.json({ error: 'Server not found' }, { status: 404 })
  }

  const body = await req.json().catch(() => ({}))
  const parsed = createWebhookSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const [hook] = await db
    .insert(webhookConfigs)
    .values({
      serverId: id,
      url: parsed.data.url,
      secret: parsed.data.secret,
      isActive: true,
    })
    .returning({
      id: webhookConfigs.id,
      serverId: webhookConfigs.serverId,
      url: webhookConfigs.url,
      isActive: webhookConfigs.isActive,
      createdAt: webhookConfigs.createdAt,
    })

  return NextResponse.json({ webhook: hook }, { status: 201 })
}
