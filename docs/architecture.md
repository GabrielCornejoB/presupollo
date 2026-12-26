# Architecture

How Presupollo is built, on one page. The *why* behind each choice is in [decisions/](decisions/).

| For | Read |
|---|---|
| Diagrams: components, data model, classes, flows | [diagrams/](diagrams/README.md) |
| Backend layers and class roles | [backend-architecture.md](backend-architecture.md) |
| Frontend folders and rules | [frontend-architecture.md](frontend-architecture.md) |
| Rules for tables, money, migrations and seed data | [data-conventions.md](data-conventions.md) |
| CI, test layers and the deployment pipeline | [ci-and-testing.md](ci-and-testing.md) |
| API rules, error types and contract | [api/](api/conventions.md) |

## Overview
The web UI calls a REST API, which keeps everything in one SQLite file. The [components diagram](diagrams/components.md) shows how they connect, and the [request flow](diagrams/request-flow.md) what happens inside the API.

- **Backend:** TypeScript on Node.js 26 (LTS) with Express 5 ([decisions/001](decisions/001-backend-language-and-framework.md)). Node runs the TypeScript sources directly, so there is no compile step; `tsc` only checks types. It is hexagonal: the business rules are in `domain/`, which imports no framework and is unit-tested (NFR-7).
- **Frontend:** React with TypeScript, built with Vite into static files, with no SSR ([decisions/002](decisions/002-frontend-framework.md)). TanStack Router for routing, TanStack Query for server data ([decisions/018](decisions/018-frontend-server-data.md)), react-i18next for languages, and shadcn/ui on Base UI with Tailwind CSS for components ([decisions/013](decisions/013-ui-components.md)). It works on a phone screen; vite-plugin-pwa turns it into a PWA later (NFR-1).
- **Database:** SQLite ([decisions/003](decisions/003-database.md)) through `better-sqlite3` ([decisions/017](decisions/017-sqlite-driver.md)) and Drizzle ORM ([decisions/004](decisions/004-orm-and-migrations.md)). It is a file in `/data`, a named Docker volume mounted into the API container, not a separate container. WAL mode.
- **API:** REST, contract-first ([decisions/006](decisions/006-api-style.md)). The contract, [api/openapi.yaml](api/openapi.yaml), is the only thing the two projects share. Both generate their types from it, and the backend also validates requests against it at runtime.
- **Repo:** one repo with independent projects, `backend/` and `frontend/`, each installed, built and tested from its own folder ([decisions/005](decisions/005-repo-layout.md)).

## Running locally
`docker compose up` runs the backend and its database; the frontend runs with its dev server, never in a container (NFR-11, [decisions/007](decisions/007-frontend-hosting.md)). The steps are in the [README](../README.md#run-it-locally).

- The backend image is rebuilt on every start, so it never runs old code. It runs twice: first as the one-shot `migrate` service, then as `api` once `migrate` has exited successfully.
- The API's port is published on localhost only. Only here, it also serves a page to try the endpoints at `/docs` ([decisions/031](decisions/031-api-docs-page.md)).
- The build context is the repo root, so the image also holds `docs/api/` next to `backend/`, as in the repo ([decisions/015](decisions/015-backend-docker-image.md)).
- Configuration is environment variables, with a `.env.example` committed in each project. The frontend's are read at build time and are public.

## Environments
| Environment | Runs where | Data | Purpose |
|---|---|---|---|
| Local | Backend and database in `docker compose`, frontend dev server | Seed and test data | Development |
| Pre-prod | Cloud, same backend build and static build as production (E8) | Test data only, never real data | Final check: smoke and E2E tests run here before every production deploy |
| Prod | Cloud (E8) | My real data | The app I use; smoke-tested after every deploy |

Pre-prod and prod are protected the same way (DEP-4, DEP-5). Hosting choices for both are made in E8 (DEP-1, DEP-7).

## Risks and open questions
- SQLite and later epics: [decisions/003](decisions/003-database.md) explains why it doesn't block cloud hosting (E8) or multi-device sync (E9). The host chosen in E8 must give the database file persistent storage or restore it on start.
- SQLite allows a single writer, so the API runs as one instance. Revisit if that ever has to change; Drizzle keeps a move to PostgreSQL possible.
- Keep the stack small enough to stay near-free when deployed.
