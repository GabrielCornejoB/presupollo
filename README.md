# Presupollo

Presupollo is a personal finance app for a single user: it records transactions per account and credit card, handles USD card charges that are paid in COP, and budgets spending and income per category by month or year. It is built in small, usable epics, each one shipping backend and UI together.

## Projects

[`backend/`](backend/README.md) is the API and [`frontend/`](frontend/README.md) is the web UI. Each is installed, checked and tested from its own folder.

## Docs map

| Document | What it is |
|---|---|
| [docs/product/vision-and-requirements.md](docs/product/vision-and-requirements.md) | Vision, glossary, the full requirements catalog with stable IDs, NFRs, scenarios, decisions log |
| [docs/product/domain-model.md](docs/product/domain-model.md) | Target conceptual data model (not binding) |
| [docs/product/changelog.md](docs/product/changelog.md) | History of requirement changes |
| [docs/process.md](docs/process.md) | How we work: the epic cycle, where things live, the GitHub workflow |
| [docs/architecture.md](docs/architecture.md) | How the system is built today: components, data conventions, CI, testing |
| [docs/backend-architecture.md](docs/backend-architecture.md) | How the backend is layered: zones, class roles, import rules |
| [docs/frontend-architecture.md](docs/frontend-architecture.md) | How the frontend is organized: feature folders, component roles, naming |
| [docs/api/](docs/api/) | API conventions and the single OpenAPI contract |
| [docs/decisions/](docs/decisions/) | Decision records for the whole project |
| [CLAUDE.md](CLAUDE.md) | Guide for Claude Code working in this repo |

The plan (epics, stories, priorities, progress) lives only in GitHub Issues and GitHub Projects. Release notes are GitHub Releases.
