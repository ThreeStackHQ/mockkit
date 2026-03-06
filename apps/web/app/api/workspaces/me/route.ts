import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getDb } from '@/lib/db/client'
import { workspaces } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function GET() {
  const session = await auth()
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getDb()
  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, session.user.workspaceId),
    with: {
      subscription: true,
    },
  })

  if (!workspace) {
    return NextResponse.json({ error: 'Workspace not found' }, { status: 404 })
  }

  return NextResponse.json({
    workspace: {
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      tier: workspace.tier,
      createdAt: workspace.createdAt,
      subscription: workspace.subscription
        ? {
            tier: workspace.subscription.tier,
            status: workspace.subscription.status,
            currentPeriodEnd: workspace.subscription.currentPeriodEnd,
          }
        : null,
    },
  })
}
