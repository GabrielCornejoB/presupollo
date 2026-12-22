# 008 — Unit testing tools

- **Status:** decided; the backend's scope is superseded: handlers, middlewares, routers, mappers and repository adapters are also unit-tested, with mocks and no server ([ci-and-testing.md](../ci-and-testing.md#testing))
- **Date:** 2026-12-11
- **Issue:** #7
- **Related requirements:** NFR-7, NFR-13

## Context
NFR-13 requires unit tests on the backend and the frontend, run in CI on every change. Each side needs a runner. The choices follow from the backend language (001) and frontend framework (002), so decide this after them. Tools for the tests that run after a deployment (NFR-14) are decided separately in [009](009-post-deployment-testing-tools.md).

**Constraints:** runs headless in GitHub Actions; free.

## Options
**Backend unit**
1. **The backend ecosystem's default runner** (e.g. Vitest/Jest for TypeScript, `go test` for Go).

**Frontend unit**
1. **Vitest or Jest + Testing Library.**
2. **The framework's own tooling** (e.g. Angular's test runner).

## Decision
**Vitest** in both projects, in its Node environment, and nothing else. Coverage is reported with `@vitest/coverage-v8`, with no threshold for now.

### What a unit test is here
- **Granular and black-box.** A test exercises one unit (a function, a class or a module) only through its public interface, and checks its outputs and effects, not how it works inside.
- **Dependencies are mocked.** Every collaborator of the unit (repositories, other services, the API client, the clock, the ID generator) is replaced by a Vitest mock (`vi.fn`, `vi.mock`) or a small hand-written fake.
- **No I/O.** No network, no database, no file system, no server started.

### Backend
- Unit tests cover the **domain layer and the application services**.
- **No HTTP-layer tests:** no Supertest, and no Express app is started. Routes, request validation and persistence are covered by the backend integration tests against a deployed server (NFR-14, [009](009-post-deployment-testing-tools.md)).

### Frontend
- Unit tests cover **TypeScript logic only**: pure functions, services that call the API (with the client mocked), state and formatting logic, i18n helpers.
- **No DOM and no component tests:** no React Testing Library, jsdom or happy-dom, and nothing is rendered. Screens and user flows are covered by the frontend UI tests against a deployed frontend (NFR-14, [009](009-post-deployment-testing-tools.md)).

## Consequences
- To be unit-testable, frontend logic lives in plain `.ts` modules outside components, and components stay thin. Backend request handlers stay thin over the services.
- Each project pins its own Vitest version ([005](005-repo-layout.md)). Everything runs headless in GitHub Actions with no browser.
- Mistakes in routes, validation wiring or rendering are only caught after a deployment (E8). That is accepted; revisit if it hurts.
