# 003 — Database

- **Status:** decided
- **Date:** 2026-12-10
- **Issue:** #6
- **Related requirements:** NFR-4, NFR-5, NFR-6, NFR-9, NFR-12, DEP-1, DEP-2, DEP-3

## Context
Single user, low volume. Must be nearly free to host later, survive redeploys, and support backups. Must not block multi-device sync in E9.

**Constraints:** cheap; SQLite acceptable; Docker.

## Options
1. **SQLite** — zero cost, a single file on a volume, trivial backups (copy file / Litestream). Single writer; host must have persistent disk.
2. **PostgreSQL in a container** — full features, easy local setup; in the cloud needs a VM with disk or a managed service (often not free).
3. **Managed serverless Postgres free tier** — no ops; free-tier limits and vendor dependency.

## Decision
Option 1: **SQLite**, accessed only by the backend.

- Locally the database is a file on a named Docker volume mounted into the API container. There is no separate database container.
- WAL journal mode, so reads don't wait on the single writer.
- Where and how it is hosted, and how it is backed up, are **not** decided here: that belongs to E8 (DEP-1, DEP-2, DEP-3).

### Why it doesn't block cloud hosting (E8)
- SQLite needs no database server, only a durable file. Any host that gives the API container persistent storage, or that restores the file from object storage on start, works. Neither needs a managed database with a fixed monthly cost (NFR-12, DEP-1).
- Backups are a file copy or a continuous stream to object storage (e.g. Litestream), which covers DEP-3 without extra servers.
- Data access goes through the ORM ([004](004-orm-and-migrations.md)), which also supports PostgreSQL. If E8 finds that no cheap host fits SQLite, moving to PostgreSQL is a migration of the schema and data, not a redesign.

### Why it doesn't block multi-device sync (E9)
- Sync is designed at the application level, not with database replication: client-generated UUIDs, `updated_at`, `version` and soft deletes on every record (NFR-4) let the API serve "changes since X" and accept queued changes, with last-write-wins by server version (NFR-5). All of that is plain columns and queries that SQLite supports.
- The backend stays the single source of truth (NFR-3), so only one process writes, which is what SQLite is good at.

### Owner scoping (NFR-9)
- Adding an `owner_id` column to every table later is an ordinary migration; nothing in SQLite prevents it.

## Consequences
- Zero cost locally and a simple setup: no database container, no credentials.
- SQLite allows one writer at a time, so the API runs as **a single instance**. That is fine for one user; revisit if E8 needs more instances.
- The host chosen in E8 must offer persistent storage or a restore-on-start flow for the database file.
- Fewer types than PostgreSQL (no native UUID, timestamp or decimal types): UUIDs and timestamps are stored as text, money as integers. The conventions in [004](004-orm-and-migrations.md) keep this consistent.
