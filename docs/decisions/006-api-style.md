# 006 — API style and contract

- **Status:** decided
- **Date:** 2026-12-11
- **Issue:** #7
- **Related requirements:** NFR-7

## Context
Each epic documents its API contract. The frontend needs typed access to it. Backend and frontend are independent projects that share no code ([005](005-repo-layout.md)), so the contract is the only thing that keeps them in step.

## Options
1. **REST + contract-first OpenAPI** — write `docs/api/openapi.yaml` first, generate types/clients and validation from it.
2. **REST + code-first** — generate OpenAPI from backend code annotations.
3. **tRPC or similar** (TypeScript only) — end-to-end types without OpenAPI; ties frontend to a TypeScript backend.

## Decision
Option 1: **REST with a contract-first OpenAPI 3.1 spec**, written by hand in [`docs/api/openapi.yaml`](../api/openapi.yaml) and following [api/conventions.md](../api/conventions.md).

- **Flow:** an endpoint is designed in the spec first (it may be sketched in the issue before), then implemented. The spec changes in the same PR as the code.
- **Frontend:** `openapi-typescript` generates TypeScript types from the spec, and `openapi-fetch` is the typed client. A wrong path, parameter or field fails to compile.
- **Backend:** the same `openapi-typescript` types type the request handlers, and `express-openapi-validator` rejects requests that don't match the spec. The error middleware turns its failures into [`VALIDATION_ERROR`](../api/errors.md#VALIDATION_ERROR) problems ([conventions](../api/conventions.md#errors)). Business rules are still checked in the domain layer (NFR-7); the validator only checks shapes.
- **Generated types are committed.** Each project has its own `generate:api` script that writes the types to a fixed file in that project (e.g. `src/api/schema.d.ts`). The files are committed, never edited by hand, and change in the same PR as the spec, so every PR shows how the types changed.
- **Rule:** a PR that changes `openapi.yaml` runs `generate:api` in both projects and commits the result.
- **Checked in CI:** each project's CI job runs `generate:api` and fails if the generated file differs from the committed one, so stale types can't reach `trunk`.

## Consequences
- No hand-written copies of request and response types: drift between backend and frontend shows up as a compile error, not a runtime bug.
- The spec is language-neutral. A backend rewritten in another language keeps the contract, and the frontend doesn't change.
- Writing OpenAPI YAML by hand is verbose and has to be learned. The document is required by NFR-7 anyway; contract-first only moves it before the code.
- Forgetting to regenerate is caught by CI, not by a reviewer. Because a change to the spec can break either project, both projects' CI jobs also run when only the spec changed.
- The validator wiring is covered by the backend integration tests after a deployment, not by unit tests ([008](008-testing-tools.md)).
- A lint step for the spec (e.g. Redocly CLI) can be added when the first spec is written, if it is cheap.
