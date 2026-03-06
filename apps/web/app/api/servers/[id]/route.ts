import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getDb } from '@/lib/db/client'
import { mockServers } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { z } from 'zod'

const updateServerSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).nullable().optional(),
})

async function getServerWithOwnership(serverId: string, workspaceId: string) {
  const db = getDb()
  const server = await db.query.mockServers.findFirst({
    where: and(eq(mockServers.id, serverId), eq(mockServers.workspaceId, workspaceId)),
  })
  return server ?? null
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const server = await getServerWithOwnership(id, session.user.workspaceId)
  if (!server) {
    return NextResponse.json({ error: 'Server not found' }, { status: 404 })
  }

  return NextResponse.json({ server })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const server = await getServerWithOwnership(id, session.user.workspaceId)
  if (!server) {
    return NextResponse.json({ error: 'Server not found' }, { status: 404 })
  }

  const body = await req.json().catch(() => ({}))
  const parsed = updateServerSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const db = getDb()
  const updates: Partial<typeof mockServers.$inferInsert> = {}
  if (parsed.data.name !== undefined) updates.name = parsed.data.name
  if (parsed.data.description !== undefined) updates.description = parsed.data.description

  const [updated] = await db
    .update(mockServers)
    .set(updates)
    .where(eq(mockServers.id, id))
    .returning()

  return NextResponse.json({ server: updated })
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const server = await getServerWithOwnership(id, session.user.workspaceId)
  if (!server) {
    return NextResponse.json({ error: 'Server not found' }, { status: 404 })
  }

  const db = getDb()
  // Cascade deletes handled by FK constraints
  await db.delete(mockServers).where(eq(mockServers.id, id))

  return NextResponse.json({ success: true })
}
