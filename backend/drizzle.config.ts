import { defineConfig } from 'drizzle-kit';

export default defineConfig({
    dialect: 'sqlite',
    schema: './src/out/drizzle/schema/*.table.ts',
    out: './migrations',
    dbCredentials: { url: process.env.DATABASE_PATH ?? 'data/presupollo.db' },
});
