import { boolean, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';
import { users } from './users';

export const workspaces = pgTable('workspaces', {
  id: varchar('id').primaryKey(),
  public: boolean('public').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, precision: 3 }).defaultNow().notNull(),
});

export const workspaceMembers = pgTable('workspace_members', {
  workspaceId: varchar('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  userId: varchar('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: varchar('role').notNull(),
  accepted: boolean('accepted').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, precision: 3 }).defaultNow().notNull(),
});
