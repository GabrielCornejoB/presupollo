# CLAUDE.md

Guide for Claude Code working on Presupollo.

## Read first
- `docs/product/vision-and-requirements.md` — what the app must do. Every requirement has a stable ID (e.g. `TX-1`, `BUD-2d`, `NFR-6`).
- `docs/process.md` — how we work.
- `docs/architecture.md` — how the system is built, on one page. It links the rest: diagrams, data conventions, backend and frontend layers, CI and testing.

## Find the current epic
- The plan lives only in **GitHub Issues + Projects**. Read it with `gh`: the issue you are working on is a Story whose parent Epic holds the goal, requirement IDs, scope and exit criteria. Design drafts (endpoint sketches, mockups) are in the comments of those issues.
- Only build what the current epic's scope covers. Later epics are not designed yet; don't implement them early, but don't block them either (check `docs/diagrams/target-data-model.md`).

## Git workflow
- Trunk-based development on `trunk`. Never commit or push directly to it.
- One branch per story, off `trunk`: `feature/<issue-number>-<short-slug>`.
- Merge only through a PR to `trunk` whose body includes `Closes #<n>`.

## Conventions
- **Reference requirement IDs** in commits and PRs, not in code comments.
- **Comment only what the code can't say**, as JSDoc when it is on a class, method, property or type. Never to restate a name or cite a requirement.
- **Code follows the `code-review-checklist` skill** (`.claude/skills/code-review-checklist/SKILL.md`): load it before writing or reviewing code.
- **Money is integers in minor units** with a currency code. Never floats (NFR-6).
- **Sync-ready records**: client-generated UUIDs, `created_at`, `updated_at`, `deleted_at`, `version` (NFR-4).
- **Business rules live in the backend domain layer** with unit tests (NFR-7).
- **Unit tests follow the `unit-tests` skill** (`.claude/skills/unit-tests/SKILL.md`): load it before writing or reviewing any `*.test.ts`.
- **Backend and database run with `docker compose up`**; the frontend is a static build run with its dev server, never containerized (NFR-11).
- **Living docs change in the same PR as the code**: any change to `docs/api/openapi.yaml` is followed by `npm run generate:api` in `backend/` and `frontend/` with the generated types committed; new or changed error types update `docs/api/errors.md`; architecture changes update `docs/architecture.md` or the page it links; a change to something drawn in `docs/diagrams/` updates its diagram. Docs describe the whole system, never one epic.
- **The API contract comes first**: an epic's endpoints are in `docs/api/openapi.yaml` before they are built. A feature story never changes it; a change gets its own issue and small PR (*Changing the contract* in `docs/process.md`).
- **Decisions**: when you make a design choice someone could later question, add a decision record in `docs/decisions/` (next number, template in its `README.md`).
- **Requirement changes**: if implementation shows a requirement must change, update `vision-and-requirements.md` and add an entry to `docs/product/changelog.md`. Never renumber IDs.
