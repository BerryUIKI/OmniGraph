import { customType, integer, pgTable, primaryKey, timestamp, varchar } from 'drizzle-orm/pg-core';
import { users } from './users';
import { workspaces } from './workspaces';

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return 'bytea';
  },
});

export const snapshots = pgTable(
  'snapshots',
  {
    workspaceId: varchar('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
    id: varchar('id').notNull(),
    blob: bytea('blob').notNull(),
    state: bytea('state'),
    updatedAt: timestamp('updated_at', { withTimezone: true, precision: 3 }).defaultNow().notNull(),
    createdBy: varchar('created_by').references(() => users.id, { onDelete: 'set null' }),
    updatedBy: varchar('updated_by').references(() => users.id, { onDelete: 'set null' }),
  },
  (table) => [
    primaryKey({ columns: [table.workspaceId, table.id] }),
  ]
);

export const updates = pgTable(
  'updates',
  {
    workspaceId: varchar('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
    id: varchar('id').notNull(),
    seq: integer('seq').notNull(),
    blob: bytea('blob').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, precision: 3 }).defaultNow().notNull(),
    createdBy: varchar('created_by').references(() => users.id, { onDelete: 'set null' }),
  },
  (table) => [
    primaryKey({ columns: [table.workspaceId, table.id, table.seq] }),
  ]
);
