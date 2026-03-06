import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getStripe } from '@/lib/stripe'
import { getDb } from '@/lib/db/client'
import { workspaces } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function POST() {
  const session = await auth()
  if (!session?.user?.workspaceId || !session.user.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getDb()
  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, session.user.workspaceId),
    with: { subscription: true },
  })

  if (!workspace) {
    return NextResponse.json({ error: 'Workspace not found' }, { status: 404 })
  }

  if (workspace.tier === 'pro') {
    return NextResponse.json({ error: 'Already on Pro plan' }, { status: 400 })
  }

  const stripe = getStripe()

  // Find or create Stripe customer
  let customerId = workspace.subscription?.stripeCustomerId

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: session.user.email,
      name: session.user.name ?? undefined,
      metadata: {
        workspaceId: workspace.id,
        userId: session.user.id,
      },
    })
    customerId = customer.id
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: process.env.STRIPE_PRICE_PRO!,
        quantity: 1,
      },
    ],
    success_url: `${process.env.NEXTAUTH_URL}/dashboard/billing?success=1`,
    cancel_url: `${process.env.NEXTAUTH_URL}/dashboard/billing`,
    metadata: {
      workspaceId: workspace.id,
    },
    subscription_data: {
      metadata: {
        workspaceId: workspace.id,
      },
    },
  })

  return NextResponse.json({ url: checkoutSession.url })
}
