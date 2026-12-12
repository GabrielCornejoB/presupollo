# 015 — Backend Docker image

- **Status:** decided
- **Date:** 2026-12-12
- **Issue:** #9
- **Related requirements:** NFR-11, NFR-12, DEP-1, DEP-7

## Context
The backend runs locally with `docker compose up`, so it needs an image. [005](005-repo-layout.md) left open how the image gets `docs/api/openapi.yaml`, which the backend reads while it runs. Where and how the backend is deployed is not known yet.

## Options
How the image gets the contract:
1. **Repo root as the build context** — plain `docker build` works everywhere; needs an ignore file so only what's used is sent.
2. **`backend/` as the context plus a named context for `docs/api/`** — keeps the context small, but every build command must pass the extra context.
3. **Copy the spec into `backend/`** — a second copy of the contract that can drift.

Base image:
1. **Debian slim** — larger; native packages such as SQLite drivers install from prebuilt binaries.
2. **Alpine** — smaller; uses musl, where native packages are more often compiled from source.

## Decision
- Build context at the repo root, with `backend/Dockerfile.dockerignore` letting in only what the image needs. The image keeps the repo's layout (`/app/backend`, `/app/docs/api`), so relative paths are the same inside and outside it.
- Base image `node:26-trixie-slim`.
- The image is for running locally. **Whether deployment uses it is not decided**: that belongs to E8 and may not involve a Docker image at all (NFR-11). If the chosen solution doesn't need the Dockerfile, it is removed from the repo.

## Consequences
- The image can be deployed as it is to any host that runs containers, without that being a commitment.
- Choosing a host that doesn't run containers (e.g. serverless functions) means deciding how local development runs without the Dockerfile and updating NFR-11 and CI.
