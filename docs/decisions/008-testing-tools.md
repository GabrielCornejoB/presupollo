# 008 — Unit testing tools

- **Status:** open
- **Date:** —
- **Issue:** —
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
_Open._

## Consequences
_To fill in once decided._
