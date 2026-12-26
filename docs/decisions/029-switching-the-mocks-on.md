# 029 — Switching the mocks on

- **Status:** decided
- **Date:** 2026-12-26
- **Issue:** #36
- **Related requirements:** NFR-7

## Context
Frontend stories run on MSW mocks ([028](028-contract-first-parallel-tracks.md)). They need one command that turns the mocks on, a way to see the loading and error states, and a guarantee that no mock reaches the production build. MSW intercepts requests with a service worker, which the browser loads from its own file.

## Options
**Turning them on**
1. **An environment variable** — easy to leave set in `.env`, and then the real backend is silently ignored.
2. **A Vite mode with its own script** — nothing to set or forget. The mode is known at build time, so other builds drop the code.

**The service worker file**
1. **A copy in `public/`**, as `msw init` does — Vite copies that folder into every build, so it would ship to production.
2. **MSW's Vite plugin** — serves the file in development, and adds it to a build only if the build uses the mocks.

**Showing the states**
1. **Change the mock code by hand** — nothing to build, but slow and easy to commit by mistake.
2. **A `mock` parameter in the URL** — each state is a link.

## Decision
Option 2 in the three cases: `npm run dev:mocks` runs Vite in the `mocks` mode, `msw/vite` serves the worker, and `?mock=` chooses a state. The mocks live in `src/mocks/`, and only `main.tsx` loads them, inside a check of the mode. How to use them is in the [frontend README](../../frontend/README.md#mocks).

## Consequences
- `npm run dev` always talks to the real backend and `npm run dev:mocks` never does, so integration stories only change the command.
- The mocks keep changes in memory, so reloading the page restores the sample data.
- The mocks repeat a few backend rules, such as unique names. They have no unit tests: the integration stories compare them with the real backend.
