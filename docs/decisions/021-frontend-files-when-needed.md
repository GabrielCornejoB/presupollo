# 021 — Frontend files are added when needed

- **Status:** decided
- **Date:** 2026-12-21
- **Issue:** #12
- **Related requirements:** NFR-7

## Context
[014](014-frontend-architecture.md) and [018](018-frontend-server-data.md) describe a feature as a screen, presentational components, a hook, and `.model` and `.api` files. Following that for the health page, which reads one endpoint and shows it, gave nine files, mostly a few lines each, and tests that only checked one line passing data to another.

## Options
1. **The full set for every feature** — one shape everywhere. A simple feature is spread over many files that add nothing.
2. **Start with a screen and a hook, split when needed** — less code to read; one judgement call each time.

## Decision
Option 2, described in [frontend-architecture.md](../frontend-architecture.md#when-to-add-a-file).

- A hook calls the typed client through `unwrap` itself; there are no `.api.ts` files.
- There are no `.model.ts` files for types that alias the generated ones.
- There are no `.logic.ts` files either: pure functions go in a plain `.ts` module named for what it holds, next to the code that uses it.
- `unwrap` throws `ApiProblem` for Problem Details and a plain error for anything else, since the UI only tells those two apart.

## Consequences
- Folders by feature and the import rules of 014 stay, as does TanStack Query (018).
- Partly supersedes 014 (the split into orchestrators and presentational components) and 018 (`.api.ts` files and their tests, `ApiUnreachable`).
- The health feature has no unit tests of its own: it holds no logic. `unwrap` and the backend are still tested.
