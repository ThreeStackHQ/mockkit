import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getDb } from '@/lib/db/client'
import { mockServers, requestLogs } from '@/lib/db/schema'
import { eq, and, gte, sql, count, avg } from 'drizzle-orm'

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

  const now = new Date()
  const ago24h = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  const ago7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const ago30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  // Counts
  const [count24h] = await db
    .select({ count: count() })
    .from(requestLogs)
    .where(and(eq(requestLogs.serverId, id), gte(requestLogs.createdAt, ago24h)))

  const [count7d] = await db
    .select({ count: count() })
    .from(requestLogs)
    .where(and(eq(requestLogs.serverId, id), gte(requestLogs.createdAt, ago7d)))

  const [count30d] = await db
    .select({ count: count() })
    .from(requestLogs)
    .where(and(eq(requestLogs.serverId, id), gte(requestLogs.createdAt, ago30d)))

  // Avg response time
  const [avgTime] = await db
    .select({ avg: avg(requestLogs.responseTimeMs) })
    .from(requestLogs)
    .where(and(eq(requestLogs.serverId, id), gte(requestLogs.createdAt, ago30d)))

  // Status distribution
  const statusRows = await db
    .select({
      status: requestLogs.responseStatus,
      count: count(),
    })
    .from(requestLogs)
    .where(and(eq(requestLogs.serverId, id), gte(requestLogs.createdAt, ago30d)))
    .groupBy(requestLogs.responseStatus)

  const statusDistribution: Record<number, number> = {}
  for (const row of statusRows) {
    statusDistribution[row.status] = row.count
  }

  // Top endpoints by count
  const topEndpointRows = await db
    .select({
      path: requestLogs.path,
      count: count(),
    })
    .from(requestLogs)
    .where(and(eq(requestLogs.serverId, id), gte(requestLogs.createdAt, ago30d)))
    .groupBy(requestLogs.path)
    .orderBy(sql`count(*) desc`)
    .limit(5)

  // Requests over time (hourly for 24h, daily for 7d)
  const hourlyRows = await db
    .select({
      hour: sql<string>`date_trunc('hour', ${requestLogs.createdAt})`,
      count: count(),
    })
    .from(requestLogs)
    .where(and(eq(requestLogs.serverId, id), gte(requestLogs.createdAt, ago24h)))
    .groupBy(sql`date_trunc('hour', ${requestLogs.createdAt})`)
    .orderBy(sql`date_trunc('hour', ${requestLogs.createdAt})`)

  return NextResponse.json({
    totalRequests24h: count24h?.count ?? 0,
    totalRequests7d: count7d?.count ?? 0,
    totalRequests30d: count30d?.count ?? 0,
    avgResponseTimeMs: avgTime?.avg ? parseFloat(String(avgTime.avg)) : 0,
    statusDistribution,
    topEndpoints: topEndpointRows.map((r) => ({ path: r.path, count: r.count })),
    requestsOverTime: hourlyRows.map((r) => ({ hour: r.hour, count: r.count })),
  })
}
