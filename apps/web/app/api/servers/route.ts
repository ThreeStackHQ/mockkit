import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getDb } from '@/lib/db/client'
import { mockServers } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { z } from 'zod'
import { canCreateServer } from '@/lib/tier'

const createServerSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getDb()
  const servers = await db.query.mockServers.findMany({
    where: eq(mockServers.workspaceId, session.user.workspaceId),
    with: {
      endpoints: { columns: { id: true } },
    },
  })

  return NextResponse.json({
    servers: servers.map((s) => ({
      ...s,
      endpointCount: s.endpoints.length,
      endpoints: undefined,
    })),
  })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json().catch(() => ({}))
  const parsed = createServerSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  // Tier limit check
  const allowed = await canCreateServer(session.user.workspaceId)
  if (!allowed) {
    return NextResponse.json(
      { error: 'Free plan allows max 3 mock servers. Upgrade to Pro for unlimited.' },
      { status: 403 }
    )
  }

  const db = getDb()
  const slug = nanoid(12)
  const [server] = await db
    .insert(mockServers)
    .values({
      workspaceId: session.user.workspaceId,
      name: parsed.data.name,
      slug,
      description: parsed.data.description ?? null,
    })
    .returning()

  return NextResponse.json({ server }, { status: 201 })
}
