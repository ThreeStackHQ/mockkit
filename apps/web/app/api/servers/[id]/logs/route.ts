import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getDb } from '@/lib/db/client'
import { mockServers, requestLogs } from '@/lib/db/schema'
import { eq, and, desc, SQL } from 'drizzle-orm'
import { getUserTier } from '@/lib/tier'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const db = getDb()

  // Verify ownership
  const server = await db.query.mockServers.findFirst({
    where: and(eq(mockServers.id, id), eq(mockServers.workspaceId, session.user.workspaceId)),
  })
  if (!server) {
    return NextResponse.json({ error: 'Server not found' }, { status: 404 })
  }

  const { searchParams } = req.nextUrl
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
  const limitParam = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '50', 10)))
  const endpointIdFilter = searchParams.get('endpointId')
  const methodFilter = searchParams.get('method')
  const statusFilter = searchParams.get('status')

  const tier = await getUserTier(session.user.workspaceId)

  // Build conditions
  const conditions: SQL[] = [eq(requestLogs.serverId, id)]
  if (endpointIdFilter) conditions.push(eq(requestLogs.endpointId, endpointIdFilter))
  if (methodFilter) conditions.push(eq(requestLogs.method, methodFilter.toUpperCase()))
  if (statusFilter) conditions.push(eq(requestLogs.responseStatus, parseInt(statusFilter, 10)))

  const whereClause = and(...conditions)

  if (tier === 'free') {
    // Free tier: last 1000 logs only
    const logs = await db
      .select()
      .from(requestLogs)
      .where(whereClause)
      .orderBy(desc(requestLogs.createdAt))
      .limit(1000)

    const paginated = logs.slice((page - 1) * limitParam, page * limitParam)
    return NextResponse.json({
      logs: paginated,
      total: logs.length,
      page,
      limit: limitParam,
      tier: 'free',
      note: 'Free plan: last 1000 logs only',
    })
  }

  // Pro tier: unlimited pagination
  const offset = (page - 1) * limitParam
  const logs = await db
    .select()
    .from(requestLogs)
    .where(whereClause)
    .orderBy(desc(requestLogs.createdAt))
    .limit(limitParam)
    .offset(offset)

  return NextResponse.json({ logs, page, limit: limitParam })
}
