import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'
import { getDb } from '@/lib/db/client'
import { workspaces, subscriptions, users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { Resend } from 'resend'
import type Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  const stripe = getStripe()
  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    return NextResponse.json(
      { error: `Webhook error: ${err instanceof Error ? err.message : 'Unknown'}` },
      { status: 400 }
    )
  }

  const db = getDb()

  const getWorkspaceId = (obj: { metadata?: Stripe.Metadata | null }): string | null =>
    obj.metadata?.workspaceId ?? null

  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const workspaceId = getWorkspaceId(sub)
      if (!workspaceId) break

      const tier = sub.status === 'active' ? 'pro' : 'free'
      const currentPeriodEnd = new Date((sub as unknown as { current_period_end: number }).current_period_end * 1000)

      // Upsert subscription
      await db
        .insert(subscriptions)
        .values({
          workspaceId,
          stripeCustomerId: sub.customer as string,
          stripeSubscriptionId: sub.id,
          tier,
          status: sub.status,
          currentPeriodEnd,
        })
        .onConflictDoUpdate({
          target: subscriptions.workspaceId,
          set: {
            stripeCustomerId: sub.customer as string,
            stripeSubscriptionId: sub.id,
            tier,
            status: sub.status,
            currentPeriodEnd,
          },
        })

      // Update workspace tier
      await db.update(workspaces).set({ tier }).where(eq(workspaces.id, workspaceId))

      // Send welcome email on new Pro subscription
      if (event.type === 'customer.subscription.created' && tier === 'pro') {
        const workspace = await db.query.workspaces.findFirst({
          where: eq(workspaces.id, workspaceId),
        })
        if (workspace) {
          const owner = await db.query.users.findFirst({
            where: eq(users.id, workspace.ownerId),
          })
          if (owner?.email) {
            const resend = new Resend(process.env.RESEND_API_KEY!)
            await resend.emails.send({
              from: process.env.RESEND_FROM_EMAIL ?? 'MockKit <noreply@mockkit.threestack.io>',
              to: owner.email,
              subject: '🎉 Welcome to MockKit Pro!',
              html: `
                <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0f172a;color:#f1f5f9;padding:40px;border-radius:12px;">
                  <h1 style="color:#6366f1;margin:0 0 8px;">Welcome to MockKit Pro! 🚀</h1>
                  <p style="color:#94a3b8;">Hey ${owner.name ?? 'there'},</p>
                  <p>You're now on MockKit Pro. Here's what you've unlocked:</p>
                  <ul style="color:#cbd5e1;line-height:2;">
                    <li>✅ Unlimited mock servers</li>
                    <li>✅ Unlimited endpoints per server</li>
                    <li>✅ 100,000 requests/day</li>
                    <li>✅ 30-day log retention</li>
                    <li>✅ Priority support</li>
                  </ul>
                  <a href="${process.env.NEXTAUTH_URL}/dashboard" 
                     style="display:inline-block;background:#6366f1;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px;">
                    Go to Dashboard →
                  </a>
                  <p style="color:#475569;font-size:12px;margin-top:32px;">MockKit — Instant Mock APIs for indie devs</p>
                </div>
              `,
            }).catch(() => {})
          }
        }
      }
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      const workspaceId = getWorkspaceId(sub)
      if (!workspaceId) break

      await db
        .update(subscriptions)
        .set({ tier: 'free', status: 'canceled' })
        .where(eq(subscriptions.workspaceId, workspaceId))

      await db.update(workspaces).set({ tier: 'free' }).where(eq(workspaces.id, workspaceId))
      break
    }

    default:
      // Ignore unhandled events
      break
  }

  return NextResponse.json({ received: true })
}
