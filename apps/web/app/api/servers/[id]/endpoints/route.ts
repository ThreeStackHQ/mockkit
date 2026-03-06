import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getDb } from '@/lib/db/client'
import { mockServers, endpoints } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { canCreateEndpoint } from '@/lib/tier'

const createEndpointSchema = z.object({
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']),
  path: z.string().min(1),
  statusCode: z.number().int().min(100).max(599).default(200),
  responseBody: z.unknown().optional(),
  responseHeaders: z.record(z.string(), z.string()).optional(),
  delayMs: z.number().int().min(0).max(30000).default(0),
})

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const db = getDb()

  // Verify server ownership
  const server = await db.query.mockServers.findFirst({
    where: and(eq(mockServers.id, id), eq(mockServers.workspaceId, session.user.workspaceId)),
  })
  if (!server) {
    return NextResponse.json({ error: 'Server not found' }, { status: 404 })
  }

  const eps = await db.query.endpoints.findMany({
    where: eq(endpoints.serverId, id),
  })

  return NextResponse.json({ endpoints: eps })
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const db = getDb()

  // Verify server ownership
  const server = await db.query.mockServers.findFirst({
    where: and(eq(mockServers.id, id), eq(mockServers.workspaceId, session.user.workspaceId)),
  })
  if (!server) {
    return NextResponse.json({ error: 'Server not found' }, { status: 404 })
  }

  // Tier limit
  const allowed = await canCreateEndpoint(id)
  if (!allowed) {
    return NextResponse.json(
      { error: 'Free plan allows max 10 endpoints per server. Upgrade to Pro for unlimited.' },
      { status: 403 }
    )
  }

  const body = await req.json().catch(() => ({}))
  const parsed = createEndpointSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const [endpoint] = await db
    .insert(endpoints)
    .values({
      serverId: id,
      method: parsed.data.method,
      path: parsed.data.path,
      statusCode: parsed.data.statusCode,
      responseBody: parsed.data.responseBody ?? null,
      responseHeaders: parsed.data.responseHeaders ?? {},
      delayMs: parsed.data.delayMs,
    })
    .returning()

  return NextResponse.json({ endpoint }, { status: 201 })
}
