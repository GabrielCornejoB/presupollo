import { fileURLToPath } from 'node:url';

import { EnvParser } from '#config/env.ts';
import { NameKeyService } from '#domain/services/name-key.service.ts';
import { CategoryGroupUseCase } from '#domain/use-cases/category-group.use-case.ts';
import { CategoryUseCase } from '#domain/use-cases/category.use-case.ts';
import { HealthUseCase } from '#domain/use-cases/health.use-case.ts';
import { PaymentMethodUseCase } from '#domain/use-cases/payment-method.use-case.ts';
import { TransactionUseCase } from '#domain/use-cases/transaction.use-case.ts';
import { ApiDocsHandler } from '#in/http/handlers/api-docs.handler.ts';
import { CategoryGroupHandler } from '#in/http/handlers/category-group.handler.ts';
import { CategoryHandler } from '#in/http/handlers/category.handler.ts';
import { HealthHandler } from '#in/http/handlers/health.handler.ts';
import { PaymentMethodHandler } from '#in/http/handlers/payment-method.handler.ts';
import { TransactionHandler } from '#in/http/handlers/transaction.handler.ts';
import { Translator } from '#in/http/i18n/translator.ts';
import { CategoryGroupHttpMapper } from '#in/http/mappers/category-group.mapper.ts';
import { CategoryHttpMapper } from '#in/http/mappers/category.mapper.ts';
import { PaymentMethodHttpMapper } from '#in/http/mappers/payment-method.mapper.ts';
import { ProblemHttpMapper } from '#in/http/mappers/problem.mapper.ts';
import { TransactionHttpMapper } from '#in/http/mappers/transaction.mapper.ts';
import { ViolationHttpMapper } from '#in/http/mappers/violation.mapper.ts';
import { ErrorHandlerMiddleware } from '#in/http/middlewares/error-handler.middleware.ts';
import { NotFoundMiddleware } from '#in/http/middlewares/not-found.middleware.ts';
import { ProblemResponder } from '#in/http/middlewares/problem-responder.ts';
import { ApiDocsRouter } from '#in/http/routers/api-docs.router.ts';
import { HttpApp } from '#in/http/routers/app.ts';
import { CategoryGroupRouter } from '#in/http/routers/category-group.router.ts';
import { CategoryRouter } from '#in/http/routers/category.router.ts';
import { HealthRouter } from '#in/http/routers/health.router.ts';
import { PaymentMethodRouter } from '#in/http/routers/payment-method.router.ts';
import { TransactionRouter } from '#in/http/routers/transaction.router.ts';
import { AppInfoDrizzleDao } from '#out/drizzle/daos/app-info.drizzle-dao.ts';
import { CategoryGroupDrizzleDao } from '#out/drizzle/daos/category-group.drizzle-dao.ts';
import { CategoryDrizzleDao } from '#out/drizzle/daos/category.drizzle-dao.ts';
import { MigrationDrizzleDao } from '#out/drizzle/daos/migration.drizzle-dao.ts';
import { PaymentMethodDrizzleDao } from '#out/drizzle/daos/payment-method.drizzle-dao.ts';
import { TransactionDrizzleDao } from '#out/drizzle/daos/transaction.drizzle-dao.ts';
import { DrizzleMigrator } from '#out/drizzle/database/drizzle-migrator.ts';
import { SqliteDatabaseFactory } from '#out/drizzle/database/sqlite-database-factory.ts';
import { CategoryGroupDrizzleMapper } from '#out/drizzle/mappers/category-group.mapper.ts';
import { CategoryDrizzleMapper } from '#out/drizzle/mappers/category.mapper.ts';
import { PaymentMethodDrizzleMapper } from '#out/drizzle/mappers/payment-method.mapper.ts';
import { TransactionDrizzleMapper } from '#out/drizzle/mappers/transaction.mapper.ts';
import { AppInfoRepositoryAdapter } from '#out/drizzle/repositories/app-info.repository-adapter.ts';
import { CategoryGroupRepositoryAdapter } from '#out/drizzle/repositories/category-group.repository-adapter.ts';
import { CategoryRepositoryAdapter } from '#out/drizzle/repositories/category.repository-adapter.ts';
import { MigrationRepositoryAdapter } from '#out/drizzle/repositories/migration.repository-adapter.ts';
import { PaymentMethodRepositoryAdapter } from '#out/drizzle/repositories/payment-method.repository-adapter.ts';
import { TransactionRepositoryAdapter } from '#out/drizzle/repositories/transaction.repository-adapter.ts';
import { DrizzleSeeder } from '#out/drizzle/seeds/drizzle-seeder.ts';
import { SampleDataSeeder } from '#out/drizzle/seeds/sample-data-seeder.ts';

export const env = new EnvParser().parse(process.env);

export const database = new SqliteDatabaseFactory().open(env.databasePath);

const appInfoDao = new AppInfoDrizzleDao();
const categoryGroupDao = new CategoryGroupDrizzleDao();
const categoryDao = new CategoryDrizzleDao();
const paymentMethodDao = new PaymentMethodDrizzleDao();
const transactionDao = new TransactionDrizzleDao();
const nameKeyService = new NameKeyService();

export const migrator = new DrizzleMigrator(
    database,
    new MigrationDrizzleDao(),
    fileURLToPath(new URL('../../migrations', import.meta.url)),
);

export const seeder = new DrizzleSeeder(
    database,
    appInfoDao,
    categoryGroupDao,
    categoryDao,
    paymentMethodDao,
);

export const sampleDataSeeder = new SampleDataSeeder(
    database,
    categoryGroupDao,
    categoryDao,
    transactionDao,
    nameKeyService,
);

const healthUseCase = new HealthUseCase(
    new AppInfoRepositoryAdapter(database, appInfoDao),
    new MigrationRepositoryAdapter(migrator),
    env.buildVersion,
);

const categoryGroupRepository = new CategoryGroupRepositoryAdapter(
    database,
    categoryGroupDao,
    categoryDao,
    new CategoryGroupDrizzleMapper(),
);
const categoryRepository = new CategoryRepositoryAdapter(
    database,
    categoryDao,
    transactionDao,
    new CategoryDrizzleMapper(),
);
const transactionRepository = new TransactionRepositoryAdapter(
    database,
    transactionDao,
    new TransactionDrizzleMapper(),
);
const categoryGroupUseCase = new CategoryGroupUseCase(
    categoryGroupRepository,
    categoryRepository,
    nameKeyService,
);
const categoryUseCase = new CategoryUseCase(
    categoryRepository,
    categoryGroupRepository,
    transactionRepository,
    nameKeyService,
);
const paymentMethodRepository = new PaymentMethodRepositoryAdapter(
    database,
    paymentMethodDao,
    new PaymentMethodDrizzleMapper(),
);
const transactionUseCase = new TransactionUseCase(
    transactionRepository,
    categoryRepository,
    paymentMethodRepository,
);

const problemMapper = new ProblemHttpMapper(new Translator(), new ViolationHttpMapper());
const problemResponder = new ProblemResponder();

const apiSpecPath = fileURLToPath(new URL('../../../docs/api/openapi.yaml', import.meta.url));
const apiDocsPagePath = fileURLToPath(new URL('../in/http/docs/api-docs.html', import.meta.url));

export const httpApp = new HttpApp({
    apiSpecPath,
    apiDocs: env.apiDocs
        ? new ApiDocsRouter(new ApiDocsHandler(apiDocsPagePath, apiSpecPath))
        : undefined,
    routers: [
        new HealthRouter(new HealthHandler(healthUseCase)),
        new CategoryGroupRouter(
            new CategoryGroupHandler(categoryGroupUseCase, new CategoryGroupHttpMapper()),
        ),
        new CategoryRouter(new CategoryHandler(categoryUseCase, new CategoryHttpMapper())),
        new PaymentMethodRouter(
            new PaymentMethodHandler(
                new PaymentMethodUseCase(paymentMethodRepository),
                new PaymentMethodHttpMapper(),
            ),
        ),
        new TransactionRouter(
            new TransactionHandler(transactionUseCase, new TransactionHttpMapper()),
        ),
    ],
    notFound: new NotFoundMiddleware(),
    errorHandler: new ErrorHandlerMiddleware(problemMapper, problemResponder, console),
});
