# 016 — Migrations as a separate step

- **Status:** decided
- **Date:** 2026-12-20
- **Issue:** #11
- **Related requirements:** NFR-4, NFR-11, NFR-14, DEP-6

## Context
[004](004-orm-and-migrations.md) chose Drizzle and said the API applies pending migrations when it starts. That ties every schema change to an API start: changing the schema and deploying the API can't happen apart, and in E8 every instance start would try to change the database. Schema changes should go through their own pipeline step, triggered only when the schema changes, like a deploy of the database.

## Options
1. **The API migrates on start** (004) — one process, nothing to orchestrate; but the API needs rights to change the schema, and a schema change can't be deployed or retried on its own.
2. **A separate migrate step** — a command that applies pending migrations and seed data, then exits. Run locally before the API, and in E8 as a pipeline job that runs when the migrations change. The API only checks that the database is up to date.

## Decision
**Option 2.** This supersedes the "run on startup" part of 004; the rest of 004 stands.

- `npm run db:migrate` (`src/main/migrate.ts`) applies pending migrations with Drizzle's `migrate()`, then loads the built-in seed rows. Seed rows have fixed ids and are inserted only when missing, so the step can run any number of times.
- The API never changes the schema. On start it compares the committed migrations with those recorded in the database and refuses to start if any are pending.
- Locally, `docker compose up` runs a one-shot `migrate` service from the backend image and starts `api` only after it exits successfully.
- In the deployment pipeline (E8), a "migrate database" job runs the same command when `backend/migrations/` changes, before the backend is deployed.

## Consequences
- Migrations must stay backward compatible with the API version that is running while they apply (expand, then contract), since the two are no longer deployed at once.
- An API started against an old database fails fast with a clear message instead of serving errors.
- E8 must design the migrate job: how it reaches the database, and how it is triggered.
