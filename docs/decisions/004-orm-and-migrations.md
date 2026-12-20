# 004 — ORM / query layer and migrations

- **Status:** decided; running migrations on startup superseded by [016](016-migrations-as-a-separate-step.md)
- **Date:** 2026-12-10
- **Issue:** #6
- **Related requirements:** NFR-4, NFR-6, NFR-9

## Context
Depends on 001 and 003. Need versioned migrations that run on startup, and a way to enforce sync fields and integer money.

## Options
1. **TypeScript:** Prisma, Drizzle, Kysely, or TypeORM, each with its own migrations.
2. **Go:** sqlc + golang-migrate (or goose), or GORM.
3. **Plain SQL migrations + a thin query layer** in either language.

## Decision
**Drizzle ORM with drizzle-kit** (from option 1), following [001](001-backend-language-and-framework.md) (TypeScript) and [003](003-database.md) (SQLite).

- **Schema in code:** tables are defined in TypeScript, which gives typed queries with no code generation step and no separate engine binary.
- **Versioned migrations:** `drizzle-kit generate` turns schema changes into numbered SQL migration files that are committed and reviewed like code. Hand-written SQL migrations are allowed for data changes and seed rows.
- **Run on startup:** the API applies pending migrations with Drizzle's `migrate()` before it starts serving requests. A failed migration stops the start.
- **Portable:** Drizzle supports both SQLite and PostgreSQL, which keeps the escape hatch in 003 open.

### How the data conventions are enforced
- **Sync fields (NFR-4):** every table includes a shared `syncColumns` helper: `id` (UUID v7 as text, primary key, client-generatable), `created_at`, `updated_at` (UTC), `deleted_at` (nullable) and `version` (integer).
- **Integer money (NFR-6):** money is declared with a shared `money()` helper that produces an `*_minor` integer column and its `currency` text column (ISO 4217).
- **Checked in CI:** a backend unit test walks every table exported by the schema and fails if a table lacks any sync column, if any column is a floating-point type, or if an `*_minor` column has no currency column next to it.
- **Owner scoping (NFR-9):** a later `owner_id` column can be added to `syncColumns` (or per table) with one generated migration.

## Consequences
- The helpers and the convention test are built when the backend is scaffolded and the first table is added, not in this decision.
- Drizzle doesn't filter soft-deleted rows or bump `version` automatically: repositories in the persistence layer must exclude `deleted_at` rows by default and increment `version` and set `updated_at` on every update. Shared repository helpers keep this in one place.
- Drizzle is younger than Prisma or TypeORM and changes faster; pin its versions and read release notes when upgrading.
- Generated migrations must be reviewed before committing, since SQLite can't alter some columns in place and drizzle-kit rebuilds the table instead.
