# 019 — Inline mapping when it is minimal

- **Status:** decided
- **Date:** 2026-12-21
- **Issue:** #12
- **Related requirements:** NFR-7

## Context
[011](011-backend-hexagonal-architecture.md) gives every entity one class per role, mappers included, and accepts that some of them are pass-through. The first endpoint, `GET /api/v1/health`, had a `HealthHttpMapper` that only added `status: 'up'`, and an `AppInfoDrizzleMapper` that only copied three fields: for each, a class, a test and a constructor argument for one line.

## Options
1. **Always a mapper** — one shape everywhere. Trivial mappings still cost a file, a test and wiring.
2. **Mapper by default, inline when minimal** — the class that needs the value builds it itself. Less code; one judgement call each time.

## Decision
Option 2, in every zone. A separate mapper stays the default. A mapping is inline only when both hold:
- it just copies or picks fields, or adds fixed values: no conversion and no conditional logic, in a few lines;
- what it maps carries no business weight (health, `app_info`).

The inline result is typed with the target type (the generated response type, or the domain model), so `tsc` still checks it. Today the health handler and `AppInfoRepositoryAdapter` map inline.

## Consequences
- Neither has a mapper; their own tests assert the mapped result.
- A spread sends every field of its source, so a field added there travels on. Where the source has fields the target must not get, such as sync columns, the fields are listed one by one.
- A mapping that grows moves to its own mapper.
- Partly supersedes the "one class per role" rule of 011, for mappers only.
