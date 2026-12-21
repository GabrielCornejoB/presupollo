# 019 — Inline HTTP mapping for minimal responses

- **Status:** decided
- **Date:** 2026-12-21
- **Issue:** #12
- **Related requirements:** NFR-7

## Context
[011](011-backend-hexagonal-architecture.md) gives every entity one class per role, HTTP mapper included, and accepts that some of them are pass-through. The first endpoint, `GET /api/v1/health`, had a `HealthHttpMapper` that only added `status: 'up'` to the domain model: a class, a test and a constructor argument for one line.

## Options
1. **Always a mapper** — one shape for every endpoint. Trivial mappings still cost a file, a test and wiring.
2. **Mapper by default, inline when minimal** — the handler builds the response itself when the mapping is the domain model spread with fixed fields, in an endpoint with no business weight. Less code; one judgement call per endpoint.

## Decision
Option 2. A separate HTTP mapper stays the default. The handler maps inline only when the mapping is minimal and the endpoint carries no business weight (health); the inline response is typed with the generated response type, so `tsc` still checks it against the contract. Any mapping with logic or more than a few lines gets its own mapper. Drizzle mappers are unchanged.

## Consequences
- Health has no HTTP mapper; its handler test asserts the response body directly.
- A spread sends every field of the domain model, so a field added to it reaches the response. Acceptable for minimal endpoints; a mapper with explicit fields is the way to prevent it.
- Partly supersedes the "one class per role" rule of 011 for HTTP mappers only.
