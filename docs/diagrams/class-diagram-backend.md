# Backend class diagram

Every class in `backend/src/`, grouped by its [zone](../backend-architecture.md#zones): `http` is `in/http/`, `domain` is `domain/` and `drizzle` is `out/drizzle/`. What each kind of class does is in [backend-architecture.md](../backend-architecture.md#class-responsibilities).

## Models
Data only, so they are interfaces. Dates are `YYYY-MM-DD` strings.

```mermaid
classDiagram
    direction LR
    class CategoryGroup {
        <<interface>>
        id: string
        name: string
        color: GroupColor
        isSystem: boolean
    }
    class Category {
        <<interface>>
        id: string
        groupId: string
        name: string
        icon: CategoryIcon
        isSystem: boolean
    }
    class PaymentMethod {
        <<interface>>
        id: string
        name: string
    }
    class Transaction {
        <<interface>>
        id: string
        date: string
        amount: Money
        categoryId: string
        paymentMethodId: string
        description: string | null
    }
    class Money {
        <<interface>>
        amountMinor: number
        currency: Currency
    }
    CategoryGroup "1" <-- "0..*" Category : groupId
    Category "1" <-- "0..*" Transaction : categoryId
    PaymentMethod "1" <-- "0..*" Transaction : paymentMethodId
    Transaction *-- "1" Money : amount
```

- Each model except `Money` also has `createdAt`, `updatedAt` and `version`, which the API returns (NFR-4).
- `name_key` is not in the models: `NameKeyService` computes it from `name` whenever a name is saved ([decisions/023](../decisions/023-unique-names.md)).
- `GroupColor`, `CategoryIcon` and `Currency` are unions of the accepted names (CAT-6, CAT-7, TX-2).

## Classes of each entity
From the router to the DAO. Arrows point at what a class uses; a dashed one means it implements that port.

```mermaid
classDiagram
    direction LR
    namespace http {
        class CategoryGroupRouter {
            basePath = /category-groups
        }
        class CategoryGroupHandler {
            list(req, res)
            create(req, res)
            update(req, res)
            getDeletionImpact(req, res)
            delete(req, res)
        }
        class CategoryGroupHttpMapper {
            toResponse(group)
        }
        class CategoryRouter {
            basePath = /categories
        }
        class CategoryHandler {
            list(req, res)
            create(req, res)
            update(req, res)
            getDeletionImpact(req, res)
            delete(req, res)
        }
        class CategoryHttpMapper {
            toResponse(category)
        }
        class PaymentMethodRouter {
            basePath = /payment-methods
        }
        class PaymentMethodHandler {
            list(req, res)
        }
        class PaymentMethodHttpMapper {
            toResponse(paymentMethod)
        }
        class TransactionRouter {
            basePath = /transactions
        }
        class TransactionHandler {
            list(req, res)
            getById(req, res)
            create(req, res)
            update(req, res)
            delete(req, res)
        }
        class TransactionHttpMapper {
            toFilters(query)
            toPageRequest(query)
            toPageResponse(page)
            toResponse(transaction)
        }
    }
    namespace domain {
        class CategoryGroupUseCase {
            list()
            create(data)
            update(id, changes)
            getDeletionImpact(id)
            delete(id)
        }
        class CategoryGroupRepository {
            <<interface>>
            findAll()
            findById(id)
            isIdTaken(id)
            findByNameKey(nameKey)
            create(data)
            update(id, changes)
            deleteMovingCategories(id, targetGroupId)
        }
        class CategoryUseCase {
            list()
            create(data)
            update(id, changes)
            getDeletionImpact(id)
            delete(id)
        }
        class CategoryRepository {
            <<interface>>
            findAll()
            findById(id)
            isIdTaken(id)
            findByNameKey(nameKey)
            countByGroup(groupId)
            create(data)
            update(id, changes)
            deleteMovingTransactions(id, targetCategoryId)
        }
        class PaymentMethodUseCase {
            list()
        }
        class PaymentMethodRepository {
            <<interface>>
            findAll()
            findById(id)
        }
        class TransactionUseCase {
            list(filters, page)
            getById(id)
            create(data)
            update(id, changes)
            delete(id)
        }
        class TransactionRepository {
            <<interface>>
            findPage(filters, page)
            findById(id)
            isIdTaken(id)
            countByCategory(categoryId)
            create(data)
            update(id, changes)
            delete(id)
        }
        class NameKeyService {
            toKey(name)
            toFreeName(resource, name, findByNameKey, ownId)
        }
    }
    namespace drizzle {
        class CategoryGroupRepositoryAdapter
        class CategoryGroupDrizzleMapper {
            toDomain(entity)
        }
        class CategoryGroupDrizzleDao {
            findAll(db)
            findByNameKey(db, nameKey)
        }
        class CategoryRepositoryAdapter
        class CategoryDrizzleMapper {
            toDomain(entity)
        }
        class CategoryDrizzleDao {
            findAll(db)
            findByNameKey(db, nameKey)
            countByGroup(db, groupId)
            moveToGroup(db, fromId, toId)
        }
        class PaymentMethodRepositoryAdapter
        class PaymentMethodDrizzleMapper {
            toDomain(entity)
        }
        class PaymentMethodDrizzleDao
        class TransactionRepositoryAdapter
        class TransactionDrizzleMapper {
            toDomain(entity)
            toRow(data)
            toRowChanges(changes)
        }
        class TransactionDrizzleDao {
            findPage(db, filters, page)
            countByCategory(db, categoryId)
            moveToCategory(db, fromId, toId)
        }
    }
    CategoryGroupRouter --> CategoryGroupHandler
    CategoryGroupHandler --> CategoryGroupUseCase
    CategoryGroupHandler --> CategoryGroupHttpMapper
    CategoryGroupUseCase --> CategoryGroupRepository
    CategoryGroupRepository <|.. CategoryGroupRepositoryAdapter
    CategoryGroupRepositoryAdapter --> CategoryGroupDrizzleDao
    CategoryGroupRepositoryAdapter --> CategoryGroupDrizzleMapper
    CategoryRouter --> CategoryHandler
    CategoryHandler --> CategoryUseCase
    CategoryHandler --> CategoryHttpMapper
    CategoryUseCase --> CategoryRepository
    CategoryRepository <|.. CategoryRepositoryAdapter
    CategoryRepositoryAdapter --> CategoryDrizzleDao
    CategoryRepositoryAdapter --> CategoryDrizzleMapper
    PaymentMethodRouter --> PaymentMethodHandler
    PaymentMethodHandler --> PaymentMethodUseCase
    PaymentMethodHandler --> PaymentMethodHttpMapper
    PaymentMethodUseCase --> PaymentMethodRepository
    PaymentMethodRepository <|.. PaymentMethodRepositoryAdapter
    PaymentMethodRepositoryAdapter --> PaymentMethodDrizzleDao
    PaymentMethodRepositoryAdapter --> PaymentMethodDrizzleMapper
    TransactionRouter --> TransactionHandler
    TransactionHandler --> TransactionUseCase
    TransactionHandler --> TransactionHttpMapper
    TransactionUseCase --> TransactionRepository
    TransactionRepository <|.. TransactionRepositoryAdapter
    TransactionRepositoryAdapter --> TransactionDrizzleDao
    TransactionRepositoryAdapter --> TransactionDrizzleMapper
    CategoryGroupUseCase --> CategoryRepository : counts what would move
    CategoryUseCase --> CategoryGroupRepository : checks the group exists
    CategoryUseCase --> TransactionRepository : counts what would move
    TransactionUseCase --> CategoryRepository : checks the category exists
    TransactionUseCase --> PaymentMethodRepository : checks the account exists
    CategoryGroupUseCase --> NameKeyService
    CategoryUseCase --> NameKeyService
    CategoryGroupRepositoryAdapter --> CategoryDrizzleDao : moves its categories
    CategoryRepositoryAdapter --> TransactionDrizzleDao : moves its transactions
```

- **Deleting** a category or group and moving what it holds is **one** port method, because it must happen in one database transaction, and transactions belong to the repository adapters (CAT-1b, CAT-3a). That is why those two adapters use a second DAO.
- **`isIdTaken`** also counts deleted records, which `findById` skips, so reusing a deleted record's id is an `ID_ALREADY_EXISTS`.
- **`NameKeyService`** computes the form of a name that must be unique ([decisions/023](../decisions/023-unique-names.md)). `toFreeName` looks for the record that has the name with a function the use case passes from its repository, so the service depends on no port. It throws `NameAlreadyExistsError` unless there is none or it is the record being edited.
- **`TransactionHttpMapper`** also reads and writes the page token, so the domain never sees it.
- **Not drawn:** the methods of the adapters, which are those of their port, and what every DAO inherits (below). Each entity also has its table in `schema/` and its type in `entities/`, which are not classes.

## Shared classes
What every request or every entity uses, and the health check.

```mermaid
classDiagram
    direction LR
    namespace http {
        class HttpApp {
            express
        }
        class HttpRouter {
            <<interface>>
            basePath
            router
        }
        class HealthRouter {
            basePath = /health
        }
        class HealthHandler {
            get(req, res)
        }
        class ApiDocsRouter {
            basePath = /docs
        }
        class ApiDocsHandler {
            getPage(req, res)
            getContract(req, res)
        }
        class NotFoundMiddleware {
            handle(req, res, next)
        }
        class ErrorHandlerMiddleware {
            handle(error, req, res, next)
        }
        class ProblemResponder {
            send(res, problem, language)
        }
        class ProblemHttpMapper {
            toProblem(error, instance, language)
        }
        class ViolationHttpMapper {
            toViolations(errors)
        }
        class Translator {
            translate(language, key, params)
        }
        class ValidationError {
            violations
        }
    }
    namespace domain {
        class HealthUseCase {
            check()
        }
        class AppInfoRepository {
            <<interface>>
            find()
        }
        class MigrationRepository {
            <<interface>>
            countPending()
        }
        class AppError {
            <<abstract>>
            id
            status
            params
            fields
        }
        class NotFoundError
        class IdAlreadyExistsError
        class NameAlreadyExistsError
        class BuiltInRecordError
        class ReferenceNotFoundError
        class ServiceUnavailableError
        class InternalError
    }
    namespace drizzle {
        class AppInfoRepositoryAdapter
        class MigrationRepositoryAdapter
        class DrizzleMigrator {
            migrate()
            pendingMigrationCount()
        }
        class DrizzleSeeder {
            seed()
        }
        class SampleDataSeeder {
            seed()
        }
        class SqliteDatabaseFactory {
            open(path)
        }
        class MigrationDrizzleDao {
            lastAppliedAt(db)
        }
        class AppInfoDrizzleDao
        class SyncTableDrizzleDao {
            <<abstract>>
            findAll(db)
            findById(db, id)
            existsByIdIncludingDeleted(db, id)
            insert(db, row)
            insertIfMissing(db, row)
            update(db, id, changes)
            softDelete(db, id)
        }
    }
    HttpApp --> HttpRouter
    HttpApp --> NotFoundMiddleware
    HttpApp --> ErrorHandlerMiddleware
    HttpRouter <|.. HealthRouter
    HealthRouter --> HealthHandler
    HttpRouter <|.. ApiDocsRouter
    ApiDocsRouter --> ApiDocsHandler
    HealthHandler --> HealthUseCase
    HealthUseCase --> AppInfoRepository
    HealthUseCase --> MigrationRepository
    AppInfoRepository <|.. AppInfoRepositoryAdapter
    MigrationRepository <|.. MigrationRepositoryAdapter
    AppInfoRepositoryAdapter --> AppInfoDrizzleDao
    MigrationRepositoryAdapter --> DrizzleMigrator
    DrizzleMigrator --> MigrationDrizzleDao
    DrizzleSeeder --> AppInfoDrizzleDao
    AppInfoDrizzleDao --|> SyncTableDrizzleDao
    ErrorHandlerMiddleware --> ProblemHttpMapper
    ErrorHandlerMiddleware --> ProblemResponder
    ProblemHttpMapper --> ViolationHttpMapper
    ProblemHttpMapper --> Translator
    ProblemHttpMapper --> AppError
    ProblemHttpMapper --> ValidationError
    AppError <|-- NotFoundError
    AppError <|-- IdAlreadyExistsError
    AppError <|-- NameAlreadyExistsError
    AppError <|-- BuiltInRecordError
    AppError <|-- ReferenceNotFoundError
    AppError <|-- ServiceUnavailableError
    AppError <|-- InternalError
```

- **Every entity's router** implements `HttpRouter`, and **every entity's DAO** extends `SyncTableDrizzleDao`, so reads skip deleted rows and updates set `updated_at` and `version` in one place (NFR-4).
- **`ApiDocsRouter`** serves the page to try the API, only when `API_DOCS` is on ([decisions/031](../decisions/031-api-docs-page.md)).
- **`DrizzleSeeder`** also uses the DAO of every entity that has built-in rows or a default one, and **`SampleDataSeeder`** the DAO of every entity that has sample data, plus `NameKeyService`. It only runs when `LOAD_SAMPLE_DATA` is on ([decisions/029](../decisions/029-sample-data-stays-local.md)).
- **`fields`** in `AppError` lists the request fields that caused the error ([decisions/030](../decisions/030-domain-errors-name-their-fields.md)).
- **Not drawn:** `main/`, whose `container.ts` creates all of these, and `EnvParser` in `config/`.
