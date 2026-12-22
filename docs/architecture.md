# Architecture

How Presupollo is built today. This is a living document: update it in the same PR as the change it describes. The *why* behind each choice lives in [decisions/](decisions/).

## Overview
```mermaid
flowchart LR
  subgraph browser [Browser]
    UI[Web UI<br/>React + Vite<br/>TanStack Router + Query]
  end
  subgraph dev [Vite dev server, locally]
    PROXY["/api proxy"]
  end
  subgraph compose [docker compose]
    MIG[migrate<br/>one-shot container] -->|migrations + seed| DB
    API[api container<br/>Node.js + Express 5] -->|Drizzle ORM| DB[(SQLite file<br/>on a Docker volume)]
  end
  CONTRACT[[docs/api/openapi.yaml]]
  UI -->|HTTP/JSON, openapi-fetch| PROXY -->|localhost:3000| API
  CONTRACT -. generated types .-> UI
  CONTRACT -. generated types + request validation .-> API
  GH[GitHub Actions CI] -->|lint, types match contract, test, build API image + UI bundle| Repo[(GitHub repo)]
```

A request, such as the health page reading `GET /api/v1/health`, crosses every piece: the screen's hook calls the typed client, the dev server proxies `/api` to the API container, the request validator checks it against the contract, and the handler calls a use case that reads SQLite through a repository adapter. The answer is the JSON resource or, for any error, a Problem Details object that the UI shows as it comes.

```mermaid
sequenceDiagram
  participant S as HealthScreen (useHealth)
  participant C as api/ client (openapi-fetch)
  participant V as Validator + HealthRouter
  participant U as HealthUseCase
  participant R as Repository adapters
  participant D as SQLite
  S->>C: GET('/health')
  C->>V: GET /api/v1/health
  V->>U: HealthHandler → check()
  U->>R: countPending(), find()
  R->>D: __drizzle_migrations, app_info
  D-->>R: rows
  R-->>U: 0 pending, AppInfo
  U-->>V: AppHealth
  V-->>C: 200 { status: "up", name, appVersion, buildVersion }
  C-->>S: Health
  Note over U,V: a failed check throws ServiceUnavailableError → 503 problem+json
  Note over C,S: problem+json → ApiProblem (title, detail shown), anything else → API not reachable
```

- **Backend:** TypeScript on Node.js 26 (LTS) with Express 5 ([decisions/001](decisions/001-backend-language-and-framework.md)). Node runs the TypeScript sources directly, so there is no compile step; `tsc` only checks types.
- **Frontend:** React with TypeScript, built with Vite into static files; TanStack Router for routing, TanStack Query for server data ([decisions/018](decisions/018-frontend-server-data.md)), react-i18next for languages, vite-plugin-pwa for the PWA later ([decisions/002](decisions/002-frontend-framework.md)). Components are shadcn/ui on Base UI, styled with Tailwind CSS ([decisions/013](decisions/013-ui-components.md)).
- **Database:** SQLite ([decisions/003](decisions/003-database.md)) through `better-sqlite3` ([decisions/017](decisions/017-sqlite-driver.md)). The database is a file in `/data`, a named Docker volume mounted into the API container, not a separate container. WAL mode; the API is the only writer, so it runs as a single instance.
- **Data access and migrations:** Drizzle ORM and drizzle-kit ([decisions/004](decisions/004-orm-and-migrations.md)). Migrations are committed SQL files applied by a separate migrate step, never by the API ([decisions/016](decisions/016-migrations-as-a-separate-step.md)).

The frontend is not containerized (NFR-11, [decisions/007-frontend-hosting.md](decisions/007-frontend-hosting.md)). Locally it runs with its dev server, which proxies `/api` to the API container on `localhost:3000`. Once deployed it is a static bundle served from static hosting.

## Components
- **Backend:** hexagonal (ports and adapters). `domain/` holds the business rules, use cases and ports, imports no framework and is unit-tested (NFR-7). `in/http/` (Express) and `out/drizzle/` (persistence) are adapters that depend on it. Details in [backend-architecture.md](backend-architecture.md) ([decisions/011](decisions/011-backend-hexagonal-architecture.md)).
- **Frontend:** a simple client-side rendered web UI, usable on a phone screen (NFR-1 later turns it into a PWA). It builds to static files; no SSR. Logic worth testing lives in plain TypeScript modules, so it can be unit-tested without rendering ([decisions/008](decisions/008-testing-tools.md)). Grouped by feature, with files split out only when needed: [frontend-architecture.md](frontend-architecture.md) ([decisions/014](decisions/014-frontend-architecture.md)).
- **Running locally:** `docker compose up` builds the backend image from `backend/Dockerfile`, rebuilding on every start so it never runs old code. It runs the image twice: first as the one-shot `migrate` service, then as the `api` service once `migrate` has exited successfully. The port is published on localhost only. The build context is the repo root, so the image also holds `docs/api/` next to `backend/`, as in the repo ([decisions/015](decisions/015-backend-docker-image.md)).
- **Configuration:** environment variables, with a `.env.example` committed in each project. The frontend's are read at build time and are public. The backend's `BUILD_VERSION` is a Docker build argument, reported by the health endpoint.
- **Health:** `GET /api/v1/health` answers `200` with `status: "up"`, the app name and version from the seeded `app_info` row, and the build version. It answers `503` [`SERVICE_UNAVAILABLE`](api/errors.md#SERVICE_UNAVAILABLE) when the database can't be read, has pending migrations or lacks the row. The UI's `/health` page shows it; the backend smoke tests (E8) will call it.

## Repo layout
One repo holding independent projects ([decisions/005](decisions/005-repo-layout.md)):

```
backend/             standalone project (API, Dockerfile)
frontend/            standalone project (static web UI)
docs/                product, architecture, API contract, decisions
docker-compose.yml   runs the backend and its database
.github/             CI workflow and actions, PR template
```

- `backend/` and `frontend/` each have their own `package.json`, lockfile, lint, format and test setup, and are installed, built and tested from their own folder. There is no root `package.json` and no shared code package. Both use Oxlint and Prettier ([decisions/012](decisions/012-linting-and-formatting.md)), run with `npm run check` and `npm run fix`, and pin the Node version in `.nvmrc`.
- The only thing they share is the API contract, `docs/api/openapi.yaml`, from which each generates its own types ([decisions/006](decisions/006-api-style.md)). Either project can be rebuilt, deployed or rewritten on its own as long as it keeps the contract.

## Data conventions
Every table follows these rules. The concrete schema lives in the code (migrations / schema files, per [decisions/004-orm-and-migrations.md](decisions/004-orm-and-migrations.md)), and [product/domain-model.md](product/domain-model.md) draws the same tables as its decided model, updated in the same PR as the schema. That file also holds the target model later epics are heading toward.

| Convention | Rule | Requirement |
|---|---|---|
| IDs | Client-generatable UUIDs (v7 preferred for ordering) | NFR-4 |
| Timestamps | `created_at`, `updated_at` in UTC | NFR-4 |
| Soft delete | `deleted_at` nullable; queries exclude deleted rows by default | NFR-4 |
| Versioning | `version` integer, incremented on every update | NFR-4 |
| Money | `*_minor` integer + `currency` ISO 4217 code; never floats. Minor units follow ISO 4217 decimals: COP 2 (COP 120,000 is `12000000`), USD 2 ([decisions/022](decisions/022-currency-decimals.md)) | NFR-6 |
| Owner scoping | Not added yet, but no design choice should prevent adding `owner_id` later | NFR-9 |
| Built-in rows | `is_system` boolean for seeded records that can't be renamed/deleted | — |

Tables are defined in `backend/src/out/drizzle/schema/*.table.ts` and take their columns from shared helpers in `columns.ts` ([decisions/004](decisions/004-orm-and-migrations.md)):

- `syncColumns`, spread into every table: `id` (UUID v7 as text, primary key, generated when the client sends none), `created_at`, `updated_at` (ISO 8601 UTC text), `deleted_at` (nullable) and `version` (integer, starts at 1). An `owner_id` can later be added here, with one generated migration (NFR-9).
- `moneyMinor('amount')` for an `amount_minor` integer and `currencyCode()` for its `currency` text column. A table with amounts in several currencies names each code `<name>_currency`.

SQLite has no UUID, timestamp or decimal types: UUIDs and UTC timestamps are stored as text, money as integers.

Two backend unit tests in CI keep the schema honest:
- **Conventions:** every table must have the sync columns with the right types, no floating-point or decimal column, every `*_minor` column must be an integer with a `currency` or `<name>_currency` text column, and no column named like money (`amount`, `price`, `balance`, `cost`, `fee`) may skip the `*_minor` form.
- **Migrations match the schema:** the latest committed migration snapshot must equal the schema, so a forgotten `npm run db:generate` fails.

Reading and writing:
- **Soft deletes:** DAOs extend a shared sync DAO whose reads add `deleted_at is null`; a read that includes deleted rows must say so in its name.
- **Updates** set `updated_at` and increment `version`; this helper is added with the first table that updates rows.

Migrations and seed data ([decisions/016](decisions/016-migrations-as-a-separate-step.md)):
- **Migrations** are versioned SQL files in `backend/migrations/`, generated by drizzle-kit from the schema, reviewed and committed. Hand-written SQL migrations are allowed for data changes.
- **The migrate step** (`npm run db:migrate`, or the `migrate` service in `docker compose`) applies pending migrations, then loads the seed data, and exits. A failed migration stops it. The API never changes the schema; it refuses to start while migrations are pending.
- **Seed data** for built-in rows (today the `app_info` row; later e.g. *Uncategorized*, *Ungrouped*, period types) has fixed ids and is inserted only when missing, so the migrate step can run any number of times.

## API
REST, contract-first ([decisions/006](decisions/006-api-style.md)). Conventions in [api/conventions.md](api/conventions.md); the contract is the single hand-written [api/openapi.yaml](api/openapi.yaml). Both projects generate TypeScript types from it (`openapi-typescript`) and commit them: the frontend uses them in its typed client (`openapi-fetch`), the backend in its handlers, and the backend also validates requests against the spec at runtime (`express-openapi-validator`). A PR that changes the spec regenerates the types in both projects. Errors are RFC 9457 Problem Details; every error type the backend returns is listed in [api/errors.md](api/errors.md). Error texts are translated by the backend, in the language the client asks for with `Accept-Language` ([decisions/010](decisions/010-error-message-language.md)).

## CI and deployment pipelines
CI only integrates and never deploys or pushes images (NFR-13). One workflow, `.github/workflows/ci.yml`, runs on every PR and every push to `trunk`, with one job per project. Each project's steps live in its own local composite action:

| Job | Action | Steps |
|---|---|---|
| `Backend` | `.github/actions/backend/` | install (`npm ci`) → API types match the contract → `npm run check` (format, lint, types) → `npm test` → build the Docker image without pushing it |
| `Frontend` | `.github/actions/frontend/` | install (`npm ci`) → API types match the contract → `npm run check` → `npm test` → `npm run build` (static bundle) |

- Each job first lists the changed files with `git diff HEAD^1 HEAD`. On a PR that is the merge commit against `trunk`; on `trunk` it is the squash-merged commit, which relies on `trunk` only taking squash merges. If nothing under the project's folder or `docs/api/` changed, the project's action is skipped and the job passes, noting it in the run summary.
- Both jobs always report, so `Backend` and `Frontend` are required checks on `trunk` and only a failing one blocks a merge.
- The workflow can only read the repo, uses no secrets and only GitHub's own actions, doesn't keep the token in the checkout (so install scripts can't read it), and cancels superseded runs of the same ref.
- **API types match the contract:** each job runs `npm run generate:api` and fails if that changes any file in the project, so types that are stale against `docs/api/openapi.yaml` can't reach `trunk` ([decisions/006](decisions/006-api-style.md)).

Deploying is a separate pipeline, built in E8 (NFR-14). After every deployment, smoke tests run first, then the tests that need a deployed app. The target is: deploy to pre-prod → smoke → integration and UI → E2E → deploy the same builds to production → smoke (DEP-6).

> **Pending (E8):** how the backend is deployed. It is not necessarily as a Docker image (NFR-11, [decisions/015](decisions/015-backend-docker-image.md)); if the chosen solution doesn't need `backend/Dockerfile`, remove it from the repo, and have CI and `docker-compose.yml` stop depending on it.
>
> **Pending (E8):** the "migrate database" job: it runs the migrate step against the deployed database when `backend/migrations/` changes, before the backend is deployed ([decisions/016](decisions/016-migrations-as-a-separate-step.md)). How it reaches the database is decided with the hosting.
>
> **Pending (E8):** what triggers each deployment, how builds move from CI to the deployment pipeline, and which environment the integration and UI tests run against.

## Environments
| Environment | Runs where | Data | Purpose |
|---|---|---|---|
| Local | Backend and database in `docker compose`, frontend dev server | Seed and test data | Development |
| Pre-prod | Cloud, same backend build and static build as production (E8) | Test data only, never real data | Final check: smoke and E2E tests run here before every production deploy |
| Prod | Cloud (E8) | My real data | The app I use; smoke-tested after every deploy |

Pre-prod and prod are protected the same way (DEP-4, DEP-5). Hosting choices for both are made in E8 (DEP-1, DEP-7).

## Testing approach
Unit tests run in CI on every change (NFR-13), with Vitest in both projects. They are granular and black-box: each tests one unit through its public interface, with every dependency mocked and no I/O (no network, database or rendering). How they are written follows the [unit-tests skill](../.claude/skills/unit-tests/SKILL.md). The post-deployment layers (2–4) start with the deployment pipeline in E8 (NFR-14); until then there are none. Unit test tools are chosen in [decisions/008-testing-tools.md](decisions/008-testing-tools.md), the rest in [decisions/009-post-deployment-testing-tools.md](decisions/009-post-deployment-testing-tools.md).

| Order | Layer | Scope | Runs against |
|---|---|---|---|
| 1 | Backend unit | Domain layer (use cases and services): budget math, statement cycles, FX estimates (NFR-7); plus repository adapters, mappers, handlers, middlewares and routers; dependencies, requests and responses mocked | CI; nothing deployed, no server or database |
| 1 | Frontend unit | TypeScript logic only, dependencies mocked; no DOM or component rendering | CI; nothing deployed, no browser |
| 2 | Backend smoke | The API is up: health endpoint answers, database reachable, migrations applied, expected build version | Every deployment |
| 2 | Frontend smoke | The UI loads in a browser without errors and reaches the API it is configured for | Every deployment |
| 3 | Backend integration | API endpoints through HTTP down to persistence | A deployed test environment with a fresh database — *pending (E8)* |
| 3 | Frontend UI | Screens and user flows in the UI | A deployed frontend, with backend calls mocked — *pending (E8)* |
| 4 | End to end | Whole solution in a browser: UI → API → database | Pre-prod, and any other environment with test data |

- Smoke tests are quick and read-only, so they can run against production. They run before anything else against a deployment, so a broken deploy fails fast with a clear cause.
- Integration and UI tests need control over the data or the backend, so they never run against pre-prod or prod.
- E2E tests create the data they need and do not depend on each other, so they can run against any environment with test data.
- What happens when production smoke tests fail (alert, rollback) is decided in E8.

## Risks and open questions
- SQLite and later epics: [decisions/003](decisions/003-database.md) explains why it doesn't block cloud hosting (E8) or multi-device sync (E9). The host chosen in E8 must give the database file persistent storage or restore it on start.
- SQLite allows a single writer, so the API runs as one instance. Revisit if that ever has to change; Drizzle keeps a move to PostgreSQL possible.
- Keep the stack small enough to stay near-free when deployed.
