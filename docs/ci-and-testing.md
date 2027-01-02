# CI and testing

How changes are checked before they merge, and what is planned for after a deployment. What must be tested is in NFR-13 and NFR-14 ([requirements](product/vision-and-requirements.md)).

## CI
CI only integrates and never deploys or pushes images (NFR-13). One workflow, `.github/workflows/ci.yml`, runs on every PR and every push to `trunk`, with one job per project. Each project's steps live in its own local composite action:

| Job | Action | Steps |
|---|---|---|
| `Backend` | `.github/actions/backend/` | install (`npm ci`) → API types match the contract → `npm run check` (format, lint, types) → `npm test` → build the Docker image without pushing it |
| `Frontend` | `.github/actions/frontend/` | install (`npm ci`) → API types match the contract → `npm run check` → `npm test` → `npm run build` (static bundle) |

- Each job first lists the changed files with `git diff HEAD^1 HEAD`. On a PR that is the merge commit against `trunk`; on `trunk` it is the squash-merged commit, which relies on `trunk` only taking squash merges. If nothing under the project's folder or `docs/api/` changed, the project's action is skipped and the job passes, noting it in the run summary.
- Both jobs always report, so `Backend` and `Frontend` are required checks on `trunk` and only a failing one blocks a merge.
- A branch must also be up to date with `trunk` to merge, so the checks always ran on what `trunk` will become. This is set in the `Feature PRs` ruleset on GitHub.
- The workflow can only read the repo, uses no secrets and only GitHub's own actions, doesn't keep the token in the checkout (so install scripts can't read it), and cancels superseded runs of the same ref.
- **API types match the contract:** each job runs `npm run generate:api` and fails if that changes any file in the project, so types that are stale against `docs/api/openapi.yaml` can't reach `trunk` ([decisions/006](decisions/006-api-style.md)).

## Deployment
Deploying is a separate pipeline, built in E8 (NFR-14). After every deployment, smoke tests run first, then the tests that need a deployed app. The target is: deploy to pre-prod → smoke → integration and UI → E2E → deploy the same builds to production → smoke (DEP-6).

> **Pending (E8):** how the backend is deployed. It is not necessarily as a Docker image (NFR-11, [decisions/015](decisions/015-backend-docker-image.md)); if the chosen solution doesn't need `backend/Dockerfile`, remove it from the repo, and have CI and `docker-compose.yml` stop depending on it.
>
> **Pending (E8):** the "migrate database" job: it runs the migrate step against the deployed database when `backend/migrations/` changes, before the backend is deployed ([decisions/016](decisions/016-migrations-as-a-separate-step.md)). How it reaches the database is decided with the hosting.
>
> **Pending (E8):** what triggers each deployment, how builds move from CI to the deployment pipeline, and which environment the integration and UI tests run against.

## Testing
Each group of features is also tested by hand on the whole app, on a developer machine, by a [QA story](process.md#qa-stories).

Unit tests run in CI on every change (NFR-13), with Vitest in both projects. They are granular and black-box: each tests one unit through its public interface, with every dependency mocked and no I/O (no network, database or rendering). How they are written follows the [unit-tests skill](../.claude/skills/unit-tests/SKILL.md). The post-deployment layers (2–4) start with the deployment pipeline in E8 (NFR-14); until then there are none. Unit test tools are chosen in [decisions/008-testing-tools.md](decisions/008-testing-tools.md), the rest in [decisions/009-post-deployment-testing-tools.md](decisions/009-post-deployment-testing-tools.md).

| Order | Layer | Scope | Runs against |
|---|---|---|---|
| 1 | Backend unit | Domain layer (use cases and services): budget math, statement cycles, FX estimates (NFR-7); plus repository adapters, mappers, handlers, middlewares and routers; dependencies, requests and responses mocked | CI; nothing deployed, no server or database |
| 1 | Frontend unit | TypeScript logic only, dependencies mocked; no DOM or component rendering | CI; nothing deployed, no browser |
| 2 | Backend smoke | The API is up: health endpoint answers, database reachable, migrations applied, expected build version | Every deployment |
| 2 | Frontend smoke | The UI loads in a browser without errors and reaches the API it is configured for | Every deployment |
| 3 | Backend integration | API endpoints through HTTP down to persistence | A deployed test environment with a fresh database — *pending (E8)* |
| 3 | Frontend UI | Screens and user flows in the UI | A deployed frontend, with backend calls mocked — *pending (E8)* |
| 4 | End to end | Whole solution in a browser: UI → API → database | Pre-prod, and any other environment with test data |

- Smoke tests are quick and read-only, so they can run against production. They run before anything else against a deployment, so a broken deploy fails fast with a clear cause.
- Integration and UI tests need control over the data or the backend, so they never run against pre-prod or prod.
- E2E tests create the data they need and do not depend on each other, so they can run against any environment with test data.
- What happens when production smoke tests fail (alert, rollback) is decided in E8.
