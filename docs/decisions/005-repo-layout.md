# 005 — Repo layout

- **Status:** decided
- **Date:** 2026-12-11
- **Issue:** #7
- **Related requirements:** NFR-7, NFR-11, NFR-13

## Context
Backend, frontend, docs, Docker files, and CI live together. One repo keeps docs, issues, and code close.

## Options
1. **Single repo, simple folders** (`backend/`, `frontend/`, `docs/`) with one `docker-compose.yml`.
2. **Monorepo with a workspace tool** (pnpm/npm workspaces, Nx, Turborepo) — shared TypeScript types/packages; more tooling.
3. **Separate repos** for backend and frontend — more overhead for one person.

## Decision
Option 1: **one repo that holds independent projects.**

```
backend/             standalone project (API, Dockerfile)
frontend/            standalone project (static web UI)
docs/                product, architecture, API contract, decisions
docker-compose.yml   runs the backend and its database
.github/             CI workflows, PR template
```

- `backend/` and `frontend/` are isolated from each other. Each has its own `package.json`, lockfile, lint and format config, test config and README, and is installed, built and tested from its own folder.
- There is no root `package.json`, no workspaces and no shared code package. Neither project imports anything from the other.
- **The only thing they share is the API contract** `docs/api/openapi.yaml` ([006](006-api-style.md)). Each project generates its own types from it and commits them ([006](006-api-style.md)).
- `docs/` belongs to no project.

The point is that each project can be built, tested and later deployed on its own, and replaced on its own: the backend could be rewritten in another language (e.g. Go) without touching the frontend, as long as it keeps the contract.

## Consequences
- Lint, format and test commands run per project, from that project's folder.
- Tool versions (TypeScript, ESLint, Vitest) are pinned per project and may drift apart. That is accepted as the price of isolation.
- **CI:** each project gets its own job, which does nothing when neither its folder nor the API contract changed. The job also checks that the project's generated API types match the contract ([006](006-api-style.md)). Don't split it into path-filtered workflows: a required status check whose workflow is skipped stays pending and blocks the merge. Later, deployments are also per project (E8).
- **Docker:** the backend reads `docs/api/openapi.yaml` while it runs, to validate requests, so the image must contain that file (a build context that includes `docs/api/`, or a step that copies the spec in). The build itself doesn't need it: the generated types are committed. Chosen when the Dockerfile is written.
- If a shared package ever becomes worth it, it needs a new decision that supersedes this one.
