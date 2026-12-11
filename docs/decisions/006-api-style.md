# 006 — API style and contract

- **Status:** open
- **Date:** —
- **Issue:** —
- **Related requirements:** NFR-7

## Context
Each epic documents its API contract. The frontend needs typed access to it.

## Options
1. **REST + contract-first OpenAPI** — write `docs/api/openapi.yaml` first, generate types/clients and validation from it.
2. **REST + code-first** — generate OpenAPI from backend code annotations.
3. **tRPC or similar** (TypeScript only) — end-to-end types without OpenAPI; ties frontend to a TypeScript backend.

## Decision
_Open._

## Consequences
_To fill in once decided._
