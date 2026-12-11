# 005 — Repo layout

- **Status:** open
- **Date:** —
- **Issue:** —
- **Related requirements:** NFR-7, NFR-11

## Context
Backend, frontend, docs, Docker files, and CI live together. One repo keeps docs, issues, and code close.

## Options
1. **Single repo, simple folders** (`backend/`, `frontend/`, `docs/`) with one `docker-compose.yml`.
2. **Monorepo with a workspace tool** (pnpm/npm workspaces, Nx, Turborepo) — shared TypeScript types/packages; more tooling.
3. **Separate repos** for backend and frontend — more overhead for one person.

## Decision
_Open._

## Consequences
_To fill in once decided._
