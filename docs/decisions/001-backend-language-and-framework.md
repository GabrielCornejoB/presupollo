# 001 — Backend language and framework

- **Status:** open
- **Date:** —
- **Issue:** —
- **Related requirements:** NFR-7, NFR-8, NFR-12

## Context
The backend holds all business rules (budgets, statement cycles, FX estimates) and exposes the API. It must be cheap to run, easy to containerize, and pleasant for me to maintain.

**Constraints:** TypeScript or Go; very low hosting cost; single user; runs in Docker.

## Options
1. **TypeScript + Express** — language I know well; can share types with a TypeScript frontend; large ecosystem. Heavier runtime than Go.
2. **TypeScript + another Node framework** (e.g. Fastify, NestJS) — same language; more structure (NestJS) or speed (Fastify); new framework to learn.
3. **Go (standard library or a light router)** — single small binary, low memory, very cheap to host; no type sharing with the frontend.

## Decision
_Open._

## Consequences
_To fill in once decided._
