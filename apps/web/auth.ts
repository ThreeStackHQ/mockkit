import NextAuth from 'next-auth'
import { DrizzleAdapter } from '@auth/drizzle-adapter'
import GitHub from 'next-auth/providers/github'
import Google from 'next-auth/providers/google'
import { eq } from 'drizzle-orm'
import { getDb } from '@/lib/db/client'
import { workspaces, workspaceMembers, users, accounts, sessions, verificationTokens } from '@/lib/db/schema'
import { nanoid } from 'nanoid'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      workspaceId: string
    }
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  adapter: DrizzleAdapter(getDb() as any, {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    usersTable: users as any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    accountsTable: accounts as any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sessionsTable: sessions as any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    verificationTokensTable: verificationTokens as any,
  }),
  session: { strategy: 'jwt' },
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        const db = getDb()
        // Look for existing workspace
        const existing = await db.query.workspaces.findFirst({
          where: eq(workspaces.ownerId, user.id),
        })
        if (existing) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ;(token as any).workspaceId = existing.id
        } else {
          // Auto-create workspace on first sign-in
          const slug = nanoid(8)
          const [ws] = await db
            .insert(workspaces)
            .values({
              name: `${user.name ?? user.email ?? 'My'} Workspace`,
              slug,
              ownerId: user.id,
              tier: 'free',
            })
            .returning()
          await db.insert(workspaceMembers).values({
            workspaceId: ws.id,
            userId: user.id,
            role: 'owner',
          })
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ;(token as any).workspaceId = ws.id
        }
      }
      return token
    },
    async session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = token as any
      if (t.workspaceId) {
        session.user.workspaceId = t.workspaceId
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
})
