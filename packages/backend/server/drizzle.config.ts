import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/data/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'postgresql://affine:affine@localhost:5432/affine',
  },
});
