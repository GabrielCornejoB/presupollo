# 003 — Database

- **Status:** open
- **Date:** —
- **Issue:** —
- **Related requirements:** NFR-4, NFR-6, NFR-12, DEP-1, DEP-2, DEP-3

## Context
Single user, low volume. Must be nearly free to host later, survive redeploys, and support backups. Must not block multi-device sync in E9.

**Constraints:** cheap; SQLite acceptable; Docker.

## Options
1. **SQLite** — zero cost, a single file on a volume, trivial backups (copy file / Litestream). Single writer; host must have persistent disk.
2. **PostgreSQL in a container** — full features, easy local setup; in the cloud needs a VM with disk or a managed service (often not free).
3. **Managed serverless Postgres free tier** — no ops; free-tier limits and vendor dependency.

## Decision
_Open._

## Consequences
_To fill in once decided._
