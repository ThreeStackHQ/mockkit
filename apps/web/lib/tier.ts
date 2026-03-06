import { getDb } from '@/lib/db/client'
import { workspaces, mockServers, endpoints } from '@/lib/db/schema'
import { eq, count } from 'drizzle-orm'

export const TIER_LIMITS = {
  free: {
    maxServers: 3,
    maxEndpointsPerServer: 10,
    maxRequestsPerDay: 1000,
    logRetentionDays: 7,
  },
  pro: {
    maxServers: Infinity,
    maxEndpointsPerServer: Infinity,
    maxRequestsPerDay: 100_000,
    logRetentionDays: 30,
  },
} as const

export async function getUserTier(workspaceId: string): Promise<'free' | 'pro'> {
  const db = getDb()
  const ws = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, workspaceId),
    columns: { tier: true },
  })
  return ws?.tier ?? 'free'
}

export async function canCreateServer(workspaceId: string): Promise<boolean> {
  const tier = await getUserTier(workspaceId)
  if (tier === 'pro') return true

  const db = getDb()
  const [result] = await db
    .select({ count: count() })
    .from(mockServers)
    .where(eq(mockServers.workspaceId, workspaceId))

  return (result?.count ?? 0) < TIER_LIMITS.free.maxServers
}

export async function canCreateEndpoint(serverId: string): Promise<boolean> {
  const db = getDb()
  // Get workspace tier via server
  const server = await db.query.mockServers.findFirst({
    where: eq(mockServers.id, serverId),
    with: { workspace: { columns: { tier: true } } },
  })

  if (!server) return false
  if (server.workspace.tier === 'pro') return true

  const [result] = await db
    .select({ count: count() })
    .from(endpoints)
    .where(eq(endpoints.serverId, serverId))

  return (result?.count ?? 0) < TIER_LIMITS.free.maxEndpointsPerServer
}
