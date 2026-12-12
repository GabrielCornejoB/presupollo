# 012 — Linting and formatting

- **Status:** decided
- **Date:** 2026-12-12
- **Issue:** #8
- **Related requirements:** NFR-13

## Context
Both projects need a linter and a formatter that run with one command, locally and in CI. The backend also needs a rule that checks what each zone may import ([011](011-backend-hexagonal-architecture.md)).

## Options
1. **ESLint (with typescript-eslint) + Prettier** — the largest rule and plugin ecosystem; slower, more configuration and packages.
2. **Oxlint + Prettier** — very fast, type-aware rules through `oxlint-tsgolint`, common plugins built in; fewer rules and plugins. I already use it in another project.
3. **Biome** — one tool for both; fewer rules than ESLint.

## Decision
Option 2, configured per project ([005](005-repo-layout.md)). Prettier sorts imports with `@ianvs/prettier-plugin-sort-imports`. Zone boundaries use `no-restricted-imports`, so no extra tool is needed.

In each project, `npm run check` verifies format, lint and types, and `npm run fix` applies what can be fixed.

**TypeScript stays on 5.x.** `openapi-typescript` ([006](006-api-style.md)) does not run on TypeScript 7.

## Consequences
- `no-restricted-imports` matches the text of an import, not the resolved file, so a new zone or import alias needs its pattern added to the backend's `.oxlintrc.json`.
- Where [005](005-repo-layout.md) mentions ESLint, it is now Oxlint.
- Move to TypeScript 7 once `openapi-typescript` supports it.
