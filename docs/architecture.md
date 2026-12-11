# Architecture

How Presupollo is built today. This is a living document: update it in the same PR as the change it describes. The *why* behind each choice lives in [decisions/](decisions/).

## Overview
Target shape (to be confirmed by the decision records):

```mermaid
flowchart LR
  UI[Web UI static build] -->|HTTP/JSON| API[Backend API container]
  API --> DB[(Database)]
  subgraph docker compose
    API
    DB
  end
  GH[GitHub Actions CI] -->|lint, test, build API image + UI bundle| Repo[(GitHub repo)]
```

With SQLite, the database is a file on a Docker volume mounted into the API container rather than a separate container.

The frontend is not containerized (NFR-11, [decisions/007-frontend-hosting.md](decisions/007-frontend-hosting.md)). Locally it runs with its dev server, which proxies API calls to the API container. Once deployed it is a static bundle served from static hosting.

## Components
- **Backend layers:** HTTP/API layer → application services → domain layer (business rules, unit-tested, no framework imports) → persistence. (NFR-7)
- **Frontend:** a simple client-side rendered web UI, usable on a phone screen (NFR-1 later turns it into a PWA). It builds to static files; no SSR.
- **Configuration:** environment variables, with a `.env.example` committed.
- **Repo layout:** to be decided in [decisions/005-repo-layout.md](decisions/005-repo-layout.md).

## Data conventions
Every table follows these rules. The concrete schema lives in the code (migrations / schema files, per [decisions/004-orm-and-migrations.md](decisions/004-orm-and-migrations.md)), not in a doc. The target conceptual model is [product/domain-model.md](product/domain-model.md).

| Convention | Rule | Requirement |
|---|---|---|
| IDs | Client-generatable UUIDs (v7 preferred for ordering) | NFR-4 |
| Timestamps | `created_at`, `updated_at` in UTC | NFR-4 |
| Soft delete | `deleted_at` nullable; queries exclude deleted rows by default | NFR-4 |
| Versioning | `version` integer, incremented on every update | NFR-4 |
| Money | `*_minor` integer + `currency` ISO 4217 code; never floats | NFR-6 |
| Owner scoping | Not added yet, but no design choice should prevent adding `owner_id` later | NFR-9 |
| Built-in rows | `is_system` boolean for seeded records that can't be renamed/deleted | — |

- **Migrations** are versioned and run automatically on startup.
- **Seed data** for built-in rows (e.g. *Uncategorized*, *Ungrouped*, period types) is loaded by migrations or a seed step on startup.

## API
Conventions in [api/conventions.md](api/conventions.md); the contract is the single [api/openapi.yaml](api/openapi.yaml).

## CI and deployment pipelines
CI only integrates PRs and never deploys (NFR-13). On every PR and every merge to `trunk`: install → lint → unit tests (backend and frontend) → build the backend Docker image and the frontend static bundle.

Deploying is a separate pipeline. After every deployment, smoke tests run first, then the tests that need a deployed app.

> **Pending (E0):** the deployment pipeline is not designed yet. To define:
> - Which environment the backend integration, frontend UI and E2E tests run against before E8 (there is no cloud yet), and how it is deployed.
> - What triggers each deployment, and how builds move from CI to the deployment pipeline.
> - The exact order after a deployment (smoke → integration and UI → E2E is the intent).
>
> Once deployed (E8), the target is: deploy to pre-prod → smoke → E2E → deploy the same builds to production → smoke (DEP-6).

## Environments
| Environment | Runs where | Data | Purpose |
|---|---|---|---|
| Local | Backend and database in `docker compose`, frontend dev server | Seed and test data | Development |
| Pre-prod | Cloud, same images and static build as production (E8) | Test data only, never real data | Final check: smoke and E2E tests run here before every production deploy |
| Prod | Cloud (E8) | My real data | The app I use; smoke-tested after every deploy |

Pre-prod and prod are protected the same way (DEP-4, DEP-5). Hosting choices for both are made in E8 (DEP-1, DEP-7).

> **Pending (E0):** whether a test environment is needed before E8 for the integration, UI and E2E tests, and what it looks like.

## Testing approach
Every layer is tested automatically (NFR-13). The order below is the intent; where layers 2–4 run is pending (see [CI and deployment pipelines](#ci-and-deployment-pipelines)). Tools are chosen in [decisions/008-testing-tools.md](decisions/008-testing-tools.md).

| Order | Layer | Scope | Runs against |
|---|---|---|---|
| 1 | Backend unit | Domain layer and services: budget math, statement cycles, FX estimates (NFR-7) | CI; nothing deployed, no framework or database |
| 1 | Frontend unit | Pure logic and individual components | CI; nothing deployed |
| 2 | Backend smoke | The API is up: health endpoint answers, database reachable, migrations applied, expected build version | Every deployment |
| 2 | Frontend smoke | The UI loads in a browser without errors and reaches the API it is configured for | Every deployment |
| 3 | Backend integration | API endpoints through HTTP down to persistence | A deployed test environment with a fresh database — *pending (E0)* |
| 3 | Frontend UI | Screens and user flows in the UI | A deployed frontend, with backend calls mocked — *pending (E0)* |
| 4 | End to end | Whole solution in a browser: UI → API → database | A deployed test environment — *pending (E0)*; after E8 also pre-prod |

- Smoke tests are quick and read-only, so they can run against production. They run before anything else against a deployment, so a broken deploy fails fast with a clear cause.
- Integration and UI tests need control over the data or the backend, so they never run against pre-prod or prod.
- E2E tests create the data they need and do not depend on each other, so they can run against any environment with test data.
- What happens when production smoke tests fail (alert, rollback) is decided in E8.

## Risks and open questions
- Choosing SQLite must not block multi-device sync (E9) or cloud hosting (E8). Check this in the database decision.
- Keep the stack small enough to stay near-free when deployed.
