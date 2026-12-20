# 018 — Unit test style and scope

- **Status:** decided
- **Date:** 2026-12-20
- **Issue:** #11
- **Related requirements:** NFR-7, NFR-13

## Context
[008](008-testing-tools.md) chose Vitest but not how tests are written or which code gets them. The first data-layer tests (#11) were coupled to configuration (one test per environment variable), asserted on the SQL Drizzle generates, and shared state between tests. Backend unit tests also covered only the domain, leaving handlers, middlewares and repository adapters with no fast checks until integration tests exist (E8).

## Options
1. **Keep it to reviewers' taste** — no overhead; tests drift in style and scope.
2. **One written standard, as a Claude Code skill** — the rules and examples live in one place that agents load whenever they touch a test, and that can be reused in other repos.

## Decision
**Option 2:** [`.claude/skills/unit-tests/SKILL.md`](../../.claude/skills/unit-tests/SKILL.md) is the standard for unit tests in both projects. In short:
- Nested `GIVEN` / `WHEN` / `THEN` blocks, with arrange, act and assert separated by blank lines.
- One scenario per test, asserting all its effects together; everything rebuilt in `beforeEach`; Vitest resets every mock between tests (`restoreMocks`).
- No I/O: dependencies are Vitest mocks, which may be partial objects typed `any` (allowed in `*.test.ts` only).
- Test our logic, not configuration or library output.

Scope on the backend widens beyond the domain: repository adapters, mappers, HTTP handlers, middlewares and routers are unit-tested too, with mocked dependencies and mocked requests and responses. DAOs, which only run queries, are left to integration tests.

## Consequences
- Some coverage moves to integration tests (E8): DAO queries, such as soft-deleted rows being excluded, have no unit test.
- Project-wide checks that scan the schema (data conventions, migrations matching the schema) stay with the unit tests, in the same shape.
