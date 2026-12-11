# 004 — ORM / query layer and migrations

- **Status:** open
- **Date:** —
- **Issue:** —
- **Related requirements:** NFR-4, NFR-6

## Context
Depends on 001 and 003. Need versioned migrations that run on startup, and a way to enforce sync fields and integer money.

## Options
1. **TypeScript:** Prisma, Drizzle, Kysely, or TypeORM, each with its own migrations.
2. **Go:** sqlc + golang-migrate (or goose), or GORM.
3. **Plain SQL migrations + a thin query layer** in either language.

## Decision
_Open._

## Consequences
_To fill in once decided._
