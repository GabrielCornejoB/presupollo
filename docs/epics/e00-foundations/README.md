# E0 — Foundations

> **Temporary.** Draft for the E0 epic issue body. Delete this file (and `docs/epics/`) once the epic issue exists.

## Goal
Have everything needed to start building features: the stack chosen, the repo laid out, the app running locally (backend and database in Docker) with CI checking every change, a sync-ready starting data model, and a thin end-to-end "walking skeleton" (UI → API → database) that proves all the pieces fit. Nothing is deployed to the cloud yet.

This epic is more planning-heavy than the others. It must keep later epics in mind (see `docs/product/domain-model.md`) without building them.

## Requirement IDs
NFR-4, NFR-6, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, NFR-13

## Constraints
- **Cost:** very cheap, nearly free (NFR-12). Low scale, single user: SQLite is acceptable.
- **Languages:** TypeScript (Express backend; React or Angular frontend) or Go for the backend.
- **CI:** GitHub Actions.
- **Runtime:** backend and database in Docker, run locally with `docker compose`; the frontend is a static build run with its dev server (NFR-11). Cloud hosting is decided later in E8 (AWS known; GCP acceptable if its free tier is better), but nothing chosen here should make it expensive.
- **Work tracking:** GitHub Issues + Projects.

## Scope
**In scope**
- Decision records 001–006 and 008 in `docs/decisions/` for the stack, conventions and testing tools.
- Repo layout (monorepo or not), linting/formatting, test setup for every layer (NFR-13): backend and frontend unit, backend and frontend smoke, backend integration, frontend UI with mocked backend, and E2E.
- `docker compose` setup for backend and database, with a one-command start; frontend dev server proxying to the API.
- GitHub Actions CI on every PR: lint, unit tests, and build the backend image and the frontend bundle. CI never deploys.
- Design the deployment pipeline and the environment the post-deployment tests run against before E8: smoke → integration and UI → E2E. Resolve the *Pending (E0)* notes in `docs/architecture.md` and NFR-13.
- Starting data model: the minimum tables for the skeleton plus the shared conventions every later table follows (UUIDs, sync fields, money fields, soft deletes, migrations, seed data).
- API conventions: contract-first or code-first, error format, IDs, dates, money format, pagination, versioning.
- Walking skeleton: one trivial end-to-end feature (e.g. a health page in the UI that reads a seeded record through the API) to prove UI → API → DB → back.

**Out of scope**
- Any real feature (transactions, categories…): E1 onward.
- Cloud deployment, pre-prod and prod environments, HTTPS, backups, login: E8.
- PWA/offline sync: E9 (but the data model must already be sync-ready).

## Exit criteria
- [ ] Decision records 001–006 and 008 in `docs/decisions/` are **decided**.
- [ ] `docker compose up` starts backend and database, and the frontend dev server runs against it, from a clean clone, documented in the repo README.
- [ ] The walking skeleton works end to end in the browser and is covered by at least one test at every layer, including an automated E2E test.
- [ ] Migrations run automatically on start; seed data loads.
- [ ] Every table follows the data conventions in `docs/architecture.md` (NFR-4, NFR-6), checked by at least one test or lint rule.
- [ ] CI runs lint, unit tests, and the backend image and frontend builds on every PR, and is green on `trunk`. It deploys nothing.
- [ ] A deployment pipeline, separate from CI, deploys to a test environment and runs smoke → integration and UI → E2E tests against it. No *Pending (E0)* notes are left in the docs.
- [ ] API conventions finalized in `docs/api/conventions.md`, with the first `docs/api/openapi.yaml`.
- [ ] `docs/architecture.md` describes the architecture with a diagram.
- [ ] The GitHub workflow section of `docs/process.md` is complete and the GitHub Project is set up.
- [ ] GitHub Release published with release notes.

## Notes for stories
- **Walking skeleton record:** a single `app_info` row (`id`, `name`, `version`, sync fields), read by `GET /api/v1/health`, which confirms the API and the database are up.
