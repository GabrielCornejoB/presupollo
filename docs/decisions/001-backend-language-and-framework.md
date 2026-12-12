# 001 — Backend language and framework

- **Status:** decided
- **Date:** 2026-12-10
- **Issue:** #6
- **Related requirements:** NFR-7, NFR-8, NFR-12

## Context
The backend holds all business rules (budgets, statement cycles, FX estimates) and exposes the API. It must be cheap to run, easy to containerize, and pleasant for me to maintain.

**Constraints:** TypeScript or Go; very low hosting cost; single user; runs in Docker.

## Options
1. **TypeScript + Express** — language I know well; can share types with a TypeScript frontend; large ecosystem. Heavier runtime than Go.
2. **TypeScript + another Node framework** (e.g. Fastify, NestJS) — same language; more structure (NestJS) or speed (Fastify); new framework to learn.
3. **Go (standard library or a light router)** — single small binary, low memory, very cheap to host; no type sharing with the frontend.

## Decision
Option 1: **TypeScript on Node.js (current LTS) with Express 5.**

- It is the stack named in the constraints (NFR-8) and one I already know, so effort goes into the product rather than the tooling.
- One language across backend and frontend, so types can be shared with a TypeScript frontend (how is decided in [005](005-repo-layout.md) and [006](006-api-style.md)).
- Express 5 forwards rejected promises from async handlers to the error middleware, so no wrapper library is needed.
- Performance differences against Fastify or Go don't matter for a single user.

## Consequences
- Express lives only in the HTTP/API layer. The domain layer is plain TypeScript with no framework imports, so business rules are unit-tested without starting a server (NFR-7).
- Express has no built-in request validation or OpenAPI support; how requests are validated against the contract is decided with the API style in [006](006-api-style.md).
- The Node runtime uses more memory and a larger image than a Go binary. That is acceptable at single-user scale and still fits small free-tier hosts (NFR-12); revisit only if hosting costs say otherwise in E8.
- The backend image is built from a Node LTS base image; the exact version is pinned when the project is scaffolded.
