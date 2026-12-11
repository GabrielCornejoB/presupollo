# 007 — Frontend hosting: static build, no container

- **Status:** decided
- **Date:** 2026-12-10
- **Issue:** —
- **Related requirements:** NFR-11, NFR-12, DEP-1, DEP-4, DEP-5

## Context
NFR-11 originally required every component, frontend included, to run as a Docker image. The frontend is a client-side rendered app (no SSR), so its build output is plain static files that need no server of its own.

## Options
1. **Frontend in a container** (e.g. nginx serving the build and proxying `/api`) — one `docker compose up` starts everything; same origin for UI and API. Costs a running container once deployed, adds a Dockerfile and image to maintain, and gives nothing a CSR app needs.
2. **Static build, no container** — local development uses the framework's dev server with a proxy to the API container; once deployed, the bundle is served from static hosting (e.g. a bucket behind a CDN). Near-free hosting, HTTPS from the CDN. Needs Node installed locally, and UI and API on different origins need either CDN routing for `/api` or CORS for the single UI origin.

## Decision
Option 2. Only the backend and database run in `docker compose`. The frontend is built to static files and is never containerized.

## Consequences
- Cheaper deployment (NFR-12, DEP-1): no host for the UI, only for the API.
- HTTPS (DEP-4) comes from the static host's CDN; this also covers PWA service workers (E9).
- Access protection (DEP-5) lives in the API. The static bundle being public is fine because it holds no data.
- CI builds the backend image and the frontend bundle, not a frontend image.
- E8 decides the static host and whether `/api` is routed through the CDN (same origin) or the API allows CORS for the UI origin.
