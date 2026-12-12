# Backend architecture

How `backend/` is layered. The rest of the system is in [architecture.md](architecture.md); why this style was chosen is in [decisions/011-backend-hexagonal-architecture.md](decisions/011-backend-hexagonal-architecture.md).

The style is **hexagonal** (ports and adapters). The core, `domain/`, holds the business models, rules, use cases and ports (NFR-7). Everything tied to a technology is an adapter around it. Dependencies only point inward.

## Zones

| Zone | Holds | May import |
|---|---|---|
| `domain/` | Domain models, ports, domain errors, domain services, use cases | Only `domain/`: no packages, no Node I/O |
| `in/http/` | Routers, handlers, middlewares, HTTP mappers, generated API types, error texts | `domain/` |
| `out/drizzle/` | Schema, DB client, repository adapters, DAOs, DB entities, mappers | `domain/` |
| `config/` | Typed environment variables, read once at startup, failing fast | Nothing else in `src/` |
| `main/` | Composition root and entry point | Everything |

- `in/` and `out/` never import each other. Values from `config/` reach them through `main/`.
- Inside `domain/`, `models`, `ports`, `errors` and `services` never import from `use-cases`.
- A lint rule run in CI enforces these boundaries, for both `#` imports and relative paths.

```
backend/src/
├── domain/
│   ├── models/        account.model.ts
│   ├── ports/         account.repository.ts
│   ├── errors/        domain-error.ts
│   ├── services/      pure rules shared by use cases
│   └── use-cases/     account.use-case.ts
├── in/http/
│   ├── api/           schema.d.ts (generated from the API contract)
│   ├── routers/       account.router.ts, app.ts
│   ├── handlers/      account.handler.ts
│   ├── mappers/       account.http-mapper.ts
│   └── middlewares/   error-handler.middleware.ts, not-found.middleware.ts
├── out/drizzle/
│   ├── schema/        account.table.ts
│   ├── entities/      account.entity.ts
│   ├── daos/          account.drizzle-dao.ts
│   ├── repositories/  account.repository-adapter.ts
│   └── mappers/       account.drizzle-mapper.ts
├── config/            env.ts
└── main/              container.ts, server.ts
```

`account` only illustrates the naming.

## Request flow

```
HTTP → middlewares → Router → Handler → HttpMapper
     → UseCase → Repository port ◁ RepositoryAdapter → DAO → SQLite
     ← DB entity → DrizzleMapper → domain model → HttpMapper → JSON
     (any throw) → error handler middleware → problem+json
```

## Class responsibilities

| Class | Does | Does not |
|---|---|---|
| Router (`AccountRouter`) | Declare path, method, middleware chain and handler | Any logic |
| Handler (`AccountHandler`) | Translate HTTP to domain and back: map the request, call the use case, set the status | Business rules |
| Middleware | Cross-cutting work: logging, 404 fallback, errors to problem+json | Business rules |
| Use case (`AccountUseCase`) | Business logic of one entity, using ports, models and domain services | Know about HTTP or the database |
| Domain service | Pure logic used by use cases | I/O |
| Port (`AccountRepository`, `XGateway` for external systems) | Interface the domain needs, in domain types | Mention any technology |
| Repository adapter (`AccountRepositoryAdapter`) | Implement the port: orchestrate DAOs, own transactions, map entities to domain | Write queries |
| DAO (`AccountDrizzleDao`) | Drizzle queries, returning DB entities | Make decisions |
| Mapper (`AccountHttpMapper`, `AccountDrizzleMapper`) | Convert between one zone's shape and the domain model | Anything else |

## Rules

1. **One class per entity per role:** router, handler, use case, port, repository adapter, DAO and mappers.
2. **Every entity has both a repository adapter and a DAO.** Use cases depend on the port, only the adapter implements it, and only the DAO queries the database. A pass-through adapter is fine.
3. **Behavior is a class, data is an interface.** Behavior classes are stateless and there are no free-standing behavior functions. `type` is used only where an interface can't express the shape, such as a union or a type derived from a schema.
4. **Manual dependency injection.** Constructor injection, no DI framework, no `getInstance()`. `main/container.ts` is the only place that instantiates behavior classes.
5. **No inbound ports.** Handlers depend on use case classes.
6. **Three model kinds, never mixed:**

   | Kind | Where | Rule |
   |---|---|---|
   | Domain model | `domain/models` | Shaped by what the business needs; may differ from the table |
   | DB entity | `out/drizzle/entities` | Derived from the Drizzle schema, never written by hand. Never leaves `out/` |
   | Request and response types | `in/http/api` | Generated from the [API contract](api/openapi.yaml), never written by hand. Never leave `in/` |

7. **Validation is split.** The shape of a request is validated against the API contract ([006](decisions/006-api-style.md)). Business rules are checked in use cases and domain services.
8. **Errors.** Use cases throw domain errors, which carry an error ID and its values: no HTTP status and no user-facing text. The error handler in `in/http` turns them into [Problem Details](api/conventions.md#errors), with the title and detail in the requested language ([010](decisions/010-error-message-language.md)). Anything else becomes `INTERNAL_ERROR` and is logged. Handlers have no `try`/`catch`: Express 5 forwards rejected promises.
9. **Transactions belong to repository adapters.** DAO methods take the database or transaction as their first argument, so one adapter can run several in one transaction. A SQLite driver with synchronous transactions (such as `better-sqlite3`) can't `await` inside one, so DAO methods are then synchronous; ports still return promises, so only `out/` would change with another database. A port spanning several repositories is added only if a use case needs it.
10. **Soft deletes and versions** (NFR-4) are handled in `out/`, with shared helpers ([004](decisions/004-orm-and-migrations.md)).

## TypeScript

- Node runs the TypeScript sources directly, so `erasableSyntaxOnly` is on: no `enum` (use unions or `as const`) and no constructor parameter properties.
- Imports that cross zones use Node subpath imports (`#domain/*`, `#in/*`, `#out/*`, `#config/*`) that point at the files; imports within a zone are relative. There are no barrel `index.ts` files. Both include the `.ts` extension.
- A method handed to Express as a callback (handler endpoint, middleware `handle`) is an arrow function property, so `this` stays bound.

## Example

```ts
// domain/ports/account.repository.ts
export interface AccountRepository {
    findById(id: string): Promise<Account | null>;
}

// domain/use-cases/account.use-case.ts
export class AccountUseCase {
    private readonly accounts: AccountRepository;

    constructor(accounts: AccountRepository) {
        this.accounts = accounts;
    }

    async getById(id: string): Promise<Account> {
        const account = await this.accounts.findById(id);
        if (!account) throw new NotFoundError('account', id);
        return account;
    }
}

// out/drizzle/repositories/account.repository-adapter.ts
export class AccountRepositoryAdapter implements AccountRepository {
    private readonly db: Database;
    private readonly dao: AccountDrizzleDao;
    private readonly mapper: AccountDrizzleMapper;

    constructor(db: Database, dao: AccountDrizzleDao, mapper: AccountDrizzleMapper) {
        this.db = db;
        this.dao = dao;
        this.mapper = mapper;
    }

    async findById(id: string): Promise<Account | null> {
        const entity = this.dao.findById(this.db, id);
        return entity ? this.mapper.toDomain(entity) : null;
    }
}

// in/http/handlers/account.handler.ts
export class AccountHandler {
    private readonly accounts: AccountUseCase;
    private readonly mapper: AccountHttpMapper;

    constructor(accounts: AccountUseCase, mapper: AccountHttpMapper) {
        this.accounts = accounts;
        this.mapper = mapper;
    }

    getById = async (req: Request<{ id: string }>, res: Response) => {
        const account = await this.accounts.getById(req.params.id);
        res.json(this.mapper.toResponse(account));
    };
}
```

## Testing

Unit tests cover use cases and domain services, with ports mocked or faked: no database, no Express ([008](decisions/008-testing-tools.md)). Routes, request validation and repository adapters and DAOs are covered by the backend integration tests against a deployment (NFR-14).
