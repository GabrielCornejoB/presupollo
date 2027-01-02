# 028 — Contract first, with frontend and backend in parallel

- **Status:** decided; integration stories superseded by 035
- **Date:** 2026-12-26
- **Issue:** #26
- **Related requirements:** NFR-7, NFR-13

## Context
Each backend story added its own endpoints to `openapi.yaml`, so a screen could not start until the backend story it used had merged. The API of an epic is approved before anything is built, so the frontend doesn't need to wait for the code behind it. It needs the contract, and something that answers its calls.

## Options
**When the contract reaches `trunk`**
1. **With each backend story** — the contract only describes what exists, but the frontend waits.
2. **Whole epic at once, before building** ([006](006-api-style.md) is already contract-first) — both sides start together, but the contract describes endpoints that don't exist yet.

**What answers the frontend meanwhile**
1. **MSW in the browser** — intercepts requests, so the real client and hooks run unchanged. Mocks are TypeScript, can use the generated types, and can keep changes in memory. They have to be written.
2. **A mock server generated from the contract**, such as Prism — nothing to write, but its answers don't follow from each other: a created category doesn't appear in the list.

**When both sides are connected**
1. **One integration story at the end of the epic** — simplest, but every mismatch appears at once.
2. **One integration story per group of features** — mismatches appear early, with a few more stories.

## Decision
Option 2 for the contract, option 1 (**MSW**) for the mocks and option 2 for the integration.

- The epic's API design ends with its endpoints in `openapi.yaml` and the types generated in both projects. In E1, #46 does it.
- Frontend stories run on mocks typed with the generated types. Mocks are for development only and never reach the production build.
- Integration stories turn the mocks off and test by hand against the real backend.
- Contract changes follow [process.md](../process.md#changing-the-contract).

## Consequences
- A backend story that takes long no longer holds a screen back, and screens can be tried sooner.
- `openapi.yaml` can describe endpoints that aren't built. The backend answers `NOT_FOUND` for them.
- A type check finds a mock with the wrong shape, but not one with the wrong behavior. The integration stories look for those.
- Changing the contract costs more, because two sides may already depend on it.
- MSW is also an option for the UI tests in [009](009-post-deployment-testing-tools.md), which is still open.
