# 031 — A local page to try the API, with Scalar

- **Status:** decided
- **Date:** 2026-12-26
- **Issue:** #32
- **Related requirements:** NFR-7, DEP-5

## Context
Backend stories merge before their screens, so I need a way to try their endpoints by hand from the browser, built from `openapi.yaml`. It is a tool for development: the API is not public, so this page must never be available in a deployed environment.

## Options
**Tool**
1. **Swagger UI** (`swagger-ui-express`) — well known, stable and works offline. Everything is on one long page, and it adds about 17 MB of packages.
2. **Scalar** — request and response side by side, a sidebar and search. It changes often, and has extras to turn off, such as an AI chat that uploads the contract.

**How to load Scalar**
1. **Its Express package** — installs 14 MB only to generate a few lines of HTML that load the browser file from a CDN. The packages would be installed in deployments too.
2. **Our own HTML page, loading the browser file from the CDN** — no dependency. The page needs internet.
3. **Host the browser file ourselves** — works offline, but it means installing 224 MB of packages or committing a 4.9 MB file.

## Decision
Scalar, with option 2.

- `backend/src/in/http/docs/api-docs.html` loads a fixed version from jsDelivr, with its hash (`integrity`), so the browser refuses a file that changed.
- The AI chat, the developer tools, telemetry and the button that opens Scalar's own client are off.
- The backend serves the page at `/docs` and the contract at `/docs/openapi.yaml`, only when `API_DOCS` is `true`. It is off by default, and only the `api` service in `docker-compose.yml` turns it on, which publishes its port on localhost only.
- `/docs` is not part of the API. It is mounted before the request validator and is not in the contract.

## Consequences
- Nothing from Scalar is installed or deployed. A deployed backend holds only an unused HTML file, and answers `NOT_FOUND` at `/docs`.
- `docker-compose.yml` must stay for local use only, as in [029](029-sample-data-stays-local.md).
- Without internet the page is blank, but the API works.
- Updating Scalar means changing the version and the hash by hand.
- The page shows every endpoint of the contract, including the ones that aren't built yet, which answer `NOT_FOUND`.
