import { fileURLToPath } from 'node:url';

import { EnvParser } from '#config/env.ts';
import { HealthUseCase } from '#domain/use-cases/health.use-case.ts';
import { HealthHandler } from '#in/http/handlers/health.handler.ts';
import { HealthHttpMapper } from '#in/http/mappers/health.http-mapper.ts';
import { ProblemHttpMapper } from '#in/http/mappers/problem.http-mapper.ts';
import { ErrorHandlerMiddleware } from '#in/http/middlewares/error-handler.middleware.ts';
import { NotFoundMiddleware } from '#in/http/middlewares/not-found.middleware.ts';
import { ProblemResponder } from '#in/http/middlewares/problem-responder.ts';
import { HttpApp } from '#in/http/routers/app.ts';
import { HealthRouter } from '#in/http/routers/health.router.ts';
import { AppInfoDrizzleDao } from '#out/drizzle/daos/app-info.drizzle-dao.ts';
import { MigrationDrizzleDao } from '#out/drizzle/daos/migration.drizzle-dao.ts';
import { DrizzleMigrator } from '#out/drizzle/database/drizzle-migrator.ts';
import { SqliteDatabaseFactory } from '#out/drizzle/database/sqlite-database-factory.ts';
import { AppInfoDrizzleMapper } from '#out/drizzle/mappers/app-info.drizzle-mapper.ts';
import { AppInfoRepositoryAdapter } from '#out/drizzle/repositories/app-info.repository-adapter.ts';
import { MigrationRepositoryAdapter } from '#out/drizzle/repositories/migration.repository-adapter.ts';
import { DrizzleSeeder } from '#out/drizzle/seeds/drizzle-seeder.ts';

export const env = new EnvParser().parse(process.env);

export const database = new SqliteDatabaseFactory().open(env.databasePath);

const appInfoDao = new AppInfoDrizzleDao();

export const migrator = new DrizzleMigrator(
    database,
    new MigrationDrizzleDao(),
    fileURLToPath(new URL('../../migrations', import.meta.url)),
);

export const seeder = new DrizzleSeeder(database, appInfoDao);

const healthUseCase = new HealthUseCase(
    new AppInfoRepositoryAdapter(database, appInfoDao, new AppInfoDrizzleMapper()),
    new MigrationRepositoryAdapter(migrator),
    env.buildVersion,
);

const problemMapper = new ProblemHttpMapper();
const problemResponder = new ProblemResponder();

export const httpApp = new HttpApp({
    apiSpecPath: fileURLToPath(new URL('../../../docs/api/openapi.yaml', import.meta.url)),
    routers: [new HealthRouter(new HealthHandler(healthUseCase, new HealthHttpMapper()))],
    notFound: new NotFoundMiddleware(problemMapper, problemResponder),
    errorHandler: new ErrorHandlerMiddleware(problemMapper, problemResponder, console),
});
