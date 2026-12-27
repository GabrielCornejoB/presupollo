# Presupollo

Presupollo is a personal finance app for a single user: it records transactions per account and credit card, handles USD card charges that are paid in COP, and budgets spending and income per category by month or year. It is built in small, usable epics, each one shipping backend and UI together.

## Projects

[`backend/`](backend/README.md) is the API and [`frontend/`](frontend/README.md) is the web UI. Each is installed, checked and tested from its own folder.

## Run it locally

You need [Docker](https://docs.docker.com/get-docker/) with Compose, and the Node version in [`frontend/.nvmrc`](frontend/.nvmrc) (`nvm install`). No `.env` file is needed.

Start the API and its database, from the repo root:

```sh
docker compose up
```

Then, in a second terminal, start the web UI:

```sh
cd frontend
nvm use
npm install
npm run dev
```

The UI is at <http://localhost:5173>. The API is at <http://localhost:3000>, and the dev server proxies `/api` to it.

`docker compose up` rebuilds the image on every start; restart it to pick up backend changes. Before the API starts, a one-shot `migrate` container applies pending database migrations and loads seed data; `docker compose run --rm migrate` runs it on its own. `docker compose down` stops it and keeps the database, which lives in a Docker volume.

### Try the API
With `docker compose up` running, open <http://localhost:3000/docs>. It lists every endpoint in the [contract](docs/api/openapi.yaml), and *Test* sends real requests to your local backend and its database. Endpoints that aren't built yet answer `NOT_FOUND`. Error texts come in English; add an `Accept-Language: es` header to a request to see them in Spanish. The page needs internet, and only exists locally ([decisions/031](docs/decisions/031-api-docs-page.md)).

### Sample data
`docker compose up` also loads sample categories, groups and about 70 expenses over the last three months, so there is something to test with. The expenses are dated from the day they are first loaded ([decisions/033](docs/decisions/033-sample-expense-dates.md)). Loading them again keeps your changes: what you edited stays edited, and what you deleted stays deleted.

To reset them, delete the database and start again. **This deletes everything in the local database**, not only the sample data:

```sh
docker compose down -v
docker compose up
```

No other environment loads them ([decisions/029](docs/decisions/029-sample-data-stays-local.md)).

## Docs map

| Document | What it is |
|---|---|
| [docs/product/vision-and-requirements.md](docs/product/vision-and-requirements.md) | Vision, glossary, the full requirements catalog with stable IDs, NFRs, scenarios, decisions log |
| [docs/product/changelog.md](docs/product/changelog.md) | History of requirement changes |
| [docs/process.md](docs/process.md) | How we work: the epic cycle, where things live, the GitHub workflow |
| [docs/architecture.md](docs/architecture.md) | How the system is built, on one page, with links to the rest |
| [docs/diagrams/](docs/diagrams/README.md) | Diagrams: components, data model and its rules, classes, flows |
| [docs/data-conventions.md](docs/data-conventions.md) | Rules for tables, money, migrations and seed data |
| [docs/ci-and-testing.md](docs/ci-and-testing.md) | CI, test layers and the deployment pipeline |
| [docs/backend-architecture.md](docs/backend-architecture.md) | How the backend is layered: zones, class roles, import rules |
| [docs/frontend-architecture.md](docs/frontend-architecture.md) | How the frontend is organized: feature folders, component roles, naming |
| [docs/api/](docs/api/) | API conventions and the single OpenAPI contract |
| [docs/decisions/](docs/decisions/) | Decision records for the whole project |
| [CLAUDE.md](CLAUDE.md) | Guide for Claude Code working in this repo |

The plan (epics, stories, priorities, progress) lives only in GitHub Issues and GitHub Projects. Release notes are GitHub Releases.
