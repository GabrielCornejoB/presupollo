# 009 — Post-deployment testing tools

- **Status:** open
- **Date:** —
- **Issue:** —
- **Related requirements:** NFR-1, NFR-14, DEP-6, DEP-7

## Context
NFR-14 requires automated tests after every deployment: backend and frontend smoke tests first, then backend integration tests and frontend UI tests (backend mocked), then end-to-end tests of the whole solution. They start with the deployment pipeline in E8, so decide this there, after 001, 002 and [008](008-testing-tools.md).

**Constraints:** runs headless in GitHub Actions; free; the tests run against a deployed stack, so they target a base URL rather than starting the app in-process; smoke and E2E tests must run against any deployed environment (DEP-7) by changing only that URL.

## Options
**Backend smoke and integration**
1. **Same runner as unit tests with an HTTP client** pointed at a base URL — one tool for the backend.
2. **The browser/E2E tool's API testing** (e.g. Playwright's request API) — one tool for every test that hits a deployment, backend smoke included.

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
