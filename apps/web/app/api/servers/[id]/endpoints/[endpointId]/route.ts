import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getDb } from '@/lib/db/client'
import { mockServers, endpoints } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { z } from 'zod'

const updateEndpointSchema = z.object({
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']).optional(),
  path: z.string().min(1).optional(),
  statusCode: z.number().int().min(100).max(599).optional(),
  responseBody: z.unknown().optional(),
  responseHeaders: z.record(z.string(), z.string()).optional(),
  delayMs: z.number().int().min(0).max(30000).optional(),
})

async function verifyOwnership(serverId: string, workspaceId: string, endpointId: string) {
  const db = getDb()
  const server = await db.query.mockServers.findFirst({
    where: and(eq(mockServers.id, serverId), eq(mockServers.workspaceId, workspaceId)),
  })
  if (!server) return null

  const endpoint = await db.query.endpoints.findFirst({
    where: and(eq(endpoints.id, endpointId), eq(endpoints.serverId, serverId)),
  })
  return endpoint ?? null
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; endpointId: string }> }
) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, endpointId } = await params
  const endpoint = await verifyOwnership(id, session.user.workspaceId, endpointId)
  if (!endpoint) {
    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
  }

  return NextResponse.json({ endpoint })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; endpointId: string }> }
) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, endpointId } = await params
  const existing = await verifyOwnership(id, session.user.workspaceId, endpointId)
  if (!existing) {
    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
  }

  const body = await req.json().catch(() => ({}))
  const parsed = updateEndpointSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const db = getDb()
  const updates: Partial<typeof endpoints.$inferInsert> = {}
  if (parsed.data.method !== undefined) updates.method = parsed.data.method
  if (parsed.data.path !== undefined) updates.path = parsed.data.path
  if (parsed.data.statusCode !== undefined) updates.statusCode = parsed.data.statusCode
  if (parsed.data.responseBody !== undefined) updates.responseBody = parsed.data.responseBody
  if (parsed.data.responseHeaders !== undefined) updates.responseHeaders = parsed.data.responseHeaders
  if (parsed.data.delayMs !== undefined) updates.delayMs = parsed.data.delayMs

  const [updated] = await db
    .update(endpoints)
    .set(updates)
    .where(eq(endpoints.id, endpointId))
    .returning()

  return NextResponse.json({ endpoint: updated })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; endpointId: string }> }
) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, endpointId } = await params
  const existing = await verifyOwnership(id, session.user.workspaceId, endpointId)
  if (!existing) {
    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
  }

  const db = getDb()
  await db.delete(endpoints).where(eq(endpoints.id, endpointId))

  return NextResponse.json({ success: true })
}
