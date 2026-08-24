import { boolean, pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: varchar('id').primaryKey(),
  name: varchar('name').notNull(),
  email: varchar('email').notNull().unique(),
  emailVerifiedAt: timestamp('email_verified', { withTimezone: true, precision: 3 }),
  avatarUrl: varchar('avatar_url'),
  createdAt: timestamp('created_at', { withTimezone: true, precision: 3 }).defaultNow().notNull(),
  password: varchar('password'),
  registered: boolean('registered').default(true).notNull(),
  disabled: boolean('disabled').default(false).notNull(),
});

export const connectedAccounts = pgTable('user_connected_accounts', {
  id: varchar('id').primaryKey(),
  userId: varchar('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: varchar('provider').notNull(),
  providerAccountId: varchar('provider_account_id').notNull(),
  scope: text('scope'),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  expiresAt: timestamp('expires_at', { withTimezone: true, precision: 3 }),
  createdAt: timestamp('created_at', { withTimezone: true, precision: 3 }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, precision: 3 }).defaultNow().notNull(),
});

export const userSessions = pgTable('multiple_users_sessions', {
  id: varchar('id').primaryKey(),
  createdAt: timestamp('created_at', { withTimezone: true, precision: 3 }).defaultNow().notNull(),
});
