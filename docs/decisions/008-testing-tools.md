# 008 — Testing tools

- **Status:** open
- **Date:** —
- **Issue:** —
- **Related requirements:** NFR-7, NFR-13

## Context
NFR-13 requires automated tests at every layer, all running in CI: backend and frontend unit tests; backend and frontend smoke tests after every deployment; backend integration tests and frontend UI tests (backend mocked) against a deployed stack; and end-to-end tests of the whole solution. Each layer needs a tool. Most choices follow from the backend language (001) and frontend framework (002), so decide this after them.

**Constraints:** runs headless in GitHub Actions; free; smoke, integration, UI and E2E tests run against a deployed stack, so they target a base URL rather than starting the app in-process; smoke and E2E tests must run against any deployed environment (DEP-7) by changing only that URL. Which environments exist before E8 is pending (see `docs/architecture.md`).

## Options
**Backend unit**
1. **The backend ecosystem's default runner** (e.g. Vitest/Jest for TypeScript, `go test` for Go).

**Backend smoke and integration**
1. **Same runner as unit tests with an HTTP client** pointed at a base URL — one tool for the backend.
2. **The browser/E2E tool's API testing** (e.g. Playwright's request API) — one tool for every test that hits a deployment, backend smoke included.

**Frontend unit**
1. **Vitest or Jest + Testing Library.**
2. **The framework's own tooling** (e.g. Angular's test runner).

**Frontend smoke and UI**
1. **The E2E browser tool with network mocking** (e.g. Playwright `page.route`) against the served bundle — same tool as E2E, real browser.
2. **MSW in the browser** to mock backend calls — mocks can be generated from the OpenAPI contract; still needs a browser runner.

**End to end**
1. **Playwright** — multi-browser including WebKit (close to iPhone Safari, NFR-1), mobile viewports, parallel runs, good CI support.
2. **Cypress** — good developer experience; weaker WebKit support.

## Decision
_Open._

## Consequences
_To fill in once decided._
