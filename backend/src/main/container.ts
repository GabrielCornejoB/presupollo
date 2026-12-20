import { fileURLToPath } from 'node:url';

import { EnvParser } from '#config/env.ts';
import { HttpApp } from '#in/http/routers/app.ts';
import { AppInfoDrizzleDao } from '#out/drizzle/daos/app-info.drizzle-dao.ts';
import { MigrationDrizzleDao } from '#out/drizzle/daos/migration.drizzle-dao.ts';
import { DrizzleMigrator } from '#out/drizzle/database/drizzle-migrator.ts';
import { SqliteDatabaseFactory } from '#out/drizzle/database/sqlite-database-factory.ts';
import { DrizzleSeeder } from '#out/drizzle/seeds/drizzle-seeder.ts';

export const env = new EnvParser().parse(process.env);

export const database = new SqliteDatabaseFactory().open(env.databasePath);

export const migrator = new DrizzleMigrator(
    database,
    new MigrationDrizzleDao(),
    fileURLToPath(new URL('../../migrations', import.meta.url)),
);

export const seeder = new DrizzleSeeder(database, new AppInfoDrizzleDao());

export const httpApp = new HttpApp([]);
