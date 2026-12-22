# 014 — Frontend architecture

- **Status:** decided; the split into orchestrators and presentational components is superseded by [021](021-frontend-files-when-needed.md)
- **Date:** 2026-12-12
- **Issue:** #8
- **Related requirements:** NFR-1, NFR-13

## Context
The frontend needs a layout before the first screen is built. Its logic must be testable without rendering ([008](008-testing-tools.md)), and components should carry little logic besides presentation.

## Options
1. **Folders by feature** — a feature's code sits together and grows one epic at a time.
2. **Folders by type** (`components/`, `hooks/`, `services/`) — simple at first, but each feature spreads across the tree.
3. **Hexagonal, like the backend** ([011](011-backend-hexagonal-architecture.md)) — consistent, but the business rules live in the backend, so most ports and adapters would only pass data through.

## Decision
Option 1, described in [frontend-architecture.md](../frontend-architecture.md).

- **Orchestrators and presentational components:** a screen calls hooks and composes components that only present. This keeps components light without a strict smart and dumb split: hooks, not components, hold the stateful logic.
- **Usual React naming:** kebab-case, no suffix on `.tsx` files, role suffixes on `.ts` files. A `.component.tsx` suffix on every component was considered; `.tsx` already says it.

## Consequences
- Import rules between `app`, `features` and shared folders are checked by lint; the difference between orchestrators and presentational components is checked in review.
- The library for server data is chosen when the first screen needs it.
