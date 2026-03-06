import {
  pgTable,
  pgEnum,
  uuid,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  jsonb,
  primaryKey,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import type { AdapterAccountType } from 'next-auth/adapters'

// ─── Enums ────────────────────────────────────────────────────────────────────

export const tierEnum = pgEnum('tier', ['free', 'pro'])
export const workspaceMemberRoleEnum = pgEnum('workspace_member_role', ['owner', 'member'])
export const httpMethodEnum = pgEnum('http_method', ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])
export const deliveryStatusEnum = pgEnum('delivery_status', ['pending', 'delivered', 'failed'])

// ─── NextAuth tables ──────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name'),
  email: text('email').unique(),
  emailVerified: timestamp('email_verified', { mode: 'date' }),
  image: text('image'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
})

export const accounts = pgTable(
  'accounts',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').$type<AdapterAccountType>().notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('provider_account_id').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })]
)

export const sessions = pgTable('sessions', {
  sessionToken: text('session_token').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
})

export const verificationTokens = pgTable(
  'verification_tokens',
  {
    identifier: text('identifier').notNull(),
    token: text('token').notNull(),
    expires: timestamp('expires', { mode: 'date' }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })]
)

// ─── Workspaces ───────────────────────────────────────────────────────────────

export const workspaces = pgTable('workspaces', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  slug: varchar('slug', { length: 8 }).notNull().unique(),
  ownerId: uuid('owner_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tier: tierEnum('tier').notNull().default('free'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
})

export const workspaceMembers = pgTable(
  'workspace_members',
  {
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: workspaceMemberRoleEnum('role').notNull().default('member'),
  },
  (t) => [primaryKey({ columns: [t.workspaceId, t.userId] })]
)

// ─── Mock Servers ─────────────────────────────────────────────────────────────

export const mockServers = pgTable('mock_servers', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  slug: varchar('slug', { length: 12 }).notNull().unique(),
  description: text('description'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
})

// ─── Endpoints ────────────────────────────────────────────────────────────────

export const endpoints = pgTable('endpoints', {
  id: uuid('id').primaryKey().defaultRandom(),
  serverId: uuid('server_id')
    .notNull()
    .references(() => mockServers.id, { onDelete: 'cascade' }),
  method: httpMethodEnum('method').notNull(),
  path: text('path').notNull(),
  statusCode: integer('status_code').notNull().default(200),
  responseBody: jsonb('response_body'),
  responseHeaders: jsonb('response_headers').notNull().default({}),
  delayMs: integer('delay_ms').notNull().default(0),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
})

// ─── Request Logs ─────────────────────────────────────────────────────────────

export const requestLogs = pgTable('request_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  serverId: uuid('server_id')
    .notNull()
    .references(() => mockServers.id, { onDelete: 'cascade' }),
  endpointId: uuid('endpoint_id').references(() => endpoints.id, { onDelete: 'set null' }),
  method: text('method').notNull(),
  path: text('path').notNull(),
  requestHeaders: jsonb('request_headers'),
  requestBody: text('request_body'),
  responseStatus: integer('response_status').notNull(),
  responseTimeMs: integer('response_time_ms').notNull(),
  ip: text('ip'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
})

// ─── Webhook Configs ──────────────────────────────────────────────────────────

export const webhookConfigs = pgTable('webhook_configs', {
  id: uuid('id').primaryKey().defaultRandom(),
  serverId: uuid('server_id')
    .notNull()
    .references(() => mockServers.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  secret: text('secret').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
})

// ─── Webhook Deliveries ───────────────────────────────────────────────────────

export const webhookDeliveries = pgTable('webhook_deliveries', {
  id: uuid('id').primaryKey().defaultRandom(),
  webhookId: uuid('webhook_id')
    .notNull()
    .references(() => webhookConfigs.id, { onDelete: 'cascade' }),
  requestLogId: uuid('request_log_id').references(() => requestLogs.id, { onDelete: 'set null' }),
  status: deliveryStatusEnum('status').notNull().default('pending'),
  attempts: integer('attempts').notNull().default(0),
  lastAttemptAt: timestamp('last_attempt_at', { mode: 'date' }),
  responseStatus: integer('response_status'),
  error: text('error'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
})

// ─── Subscriptions ────────────────────────────────────────────────────────────

export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' })
    .unique(),
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  tier: tierEnum('tier').notNull().default('free'),
  status: text('status').notNull().default('active'),
  currentPeriodEnd: timestamp('current_period_end', { mode: 'date' }),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
})

// ─── API Keys ─────────────────────────────────────────────────────────────────

export const apiKeys = pgTable('api_keys', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id')
    .notNull()
    .references(() => workspaces.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  keyPrefix: varchar('key_prefix', { length: 12 }).notNull(),
  keyHash: text('key_hash').notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  lastUsedAt: timestamp('last_used_at', { mode: 'date' }),
})

// ─── Relations ────────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  sessions: many(sessions),
  workspacesOwned: many(workspaces),
  workspaceMembers: many(workspaceMembers),
}))

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, { fields: [workspaces.ownerId], references: [users.id] }),
  members: many(workspaceMembers),
  servers: many(mockServers),
  subscription: one(subscriptions, { fields: [workspaces.id], references: [subscriptions.workspaceId] }),
  apiKeys: many(apiKeys),
}))

export const workspaceMembersRelations = relations(workspaceMembers, ({ one }) => ({
  workspace: one(workspaces, { fields: [workspaceMembers.workspaceId], references: [workspaces.id] }),
  user: one(users, { fields: [workspaceMembers.userId], references: [users.id] }),
}))

export const mockServersRelations = relations(mockServers, ({ one, many }) => ({
  workspace: one(workspaces, { fields: [mockServers.workspaceId], references: [workspaces.id] }),
  endpoints: many(endpoints),
  requestLogs: many(requestLogs),
  webhookConfigs: many(webhookConfigs),
}))

export const endpointsRelations = relations(endpoints, ({ one, many }) => ({
  server: one(mockServers, { fields: [endpoints.serverId], references: [mockServers.id] }),
  requestLogs: many(requestLogs),
}))

export const requestLogsRelations = relations(requestLogs, ({ one, many }) => ({
  server: one(mockServers, { fields: [requestLogs.serverId], references: [mockServers.id] }),
  endpoint: one(endpoints, { fields: [requestLogs.endpointId], references: [endpoints.id] }),
  webhookDeliveries: many(webhookDeliveries),
}))

export const webhookConfigsRelations = relations(webhookConfigs, ({ one, many }) => ({
  server: one(mockServers, { fields: [webhookConfigs.serverId], references: [mockServers.id] }),
  deliveries: many(webhookDeliveries),
}))

export const webhookDeliveriesRelations = relations(webhookDeliveries, ({ one }) => ({
  webhookConfig: one(webhookConfigs, { fields: [webhookDeliveries.webhookId], references: [webhookConfigs.id] }),
  requestLog: one(requestLogs, { fields: [webhookDeliveries.requestLogId], references: [requestLogs.id] }),
}))

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  workspace: one(workspaces, { fields: [subscriptions.workspaceId], references: [workspaces.id] }),
}))

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  workspace: one(workspaces, { fields: [apiKeys.workspaceId], references: [workspaces.id] }),
}))
