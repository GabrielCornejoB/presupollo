# 013 — UI components and styling

- **Status:** decided
- **Date:** 2026-12-12
- **Issue:** #8
- **Related requirements:** NFR-1

## Context
[002](002-frontend-framework.md) left the styling to the frontend scaffold. The UI must work on a phone screen first, be themable and customizable, and not require building every component from scratch.

## Options
1. **Plain Tailwind CSS or CSS Modules** — full control; every component is built by hand.
2. **shadcn/ui on Base UI** — Tailwind components copied into the repo, with behavior and accessibility from Base UI. Includes charts, date picker and drawer. The component code is ours to maintain.
3. **Mantine** — the most complete set of ready components; its own styling system, and deep restyling goes through its API.
4. **HeroUI** — Tailwind and React Aria; its current major version is recent.
5. **daisyUI** — Tailwind class names for themes and looks; no behavior, so date pickers and comboboxes need other libraries.

## Decision
Option 2: **shadcn/ui on Base UI**, with Tailwind CSS v4. Themes are CSS variables in the frontend's stylesheet. Components are added when a feature needs them.

## Consequences
- Any component can be changed directly, but upstream fixes don't arrive by upgrading a package.
- Dark theme variables exist; switching to them is built when a feature asks for it.
