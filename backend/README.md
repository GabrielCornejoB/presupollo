# Backend

The Presupollo API: TypeScript on Node.js with Express 5. How it is layered: [docs/backend-architecture.md](../docs/backend-architecture.md).

Needs the Node version in `.nvmrc` (`nvm use`). Run everything from this folder.

```sh
npm install
npm run db:migrate  # create or update the local database and load seed data
npm run dev         # start the API, restarting on changes
```

The API refuses to start while the database has pending migrations: run `npm run db:migrate` first, and again after pulling schema changes.

This runs the API on your machine, without Docker. To run it in its container, use `docker compose up` from the repo root ([README](../README.md#run-it-locally)). Both listen on port 3000, so run one at a time.

| Command                | Does                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `npm run check`        | Check formatting, lint (including the zone import rules) and types                        |
| `npm run fix`          | Fix lint problems and format                                                              |
| `npm test`             | Run the unit tests with coverage (`npm run test:watch` while working)                     |
| `npm run db:generate`  | Generate a migration in `migrations/` from changes to `src/out/drizzle/schema/*.table.ts` |
| `npm run db:migrate`   | Apply pending migrations and load seed data; safe to run again                            |
| `npm run generate:api` | Regenerate `src/in/http/api/schema.d.ts` from `docs/api/openapi.yaml`; commit the result  |

## Configuration

Environment variables, all optional. Copy `.env.example` to `.env` to set them locally.

| Variable           | Default              | Meaning                                                                                                                                                        |
| ------------------ | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`             | `3000`               | Port the API listens on                                                                                                                                        |
| `DATABASE_PATH`    | `data/presupollo.db` | SQLite file, relative to `backend/` or absolute (`/data/presupollo.db` in Docker)                                                                              |
| `BUILD_VERSION`    | `dev`                | Version of the build, reported by `GET /api/v1/health`; a Docker build argument in the image                                                                   |
| `LOAD_SAMPLE_DATA` | `false`              | `true` makes the migrate step also load sample data; only `docker-compose.yml` turns it on ([decisions/029](../docs/decisions/029-sample-data-stays-local.md)) |
| `API_DOCS`         | `false`              | `true` serves a page to try the API at `/docs`; only `docker-compose.yml` turns it on ([decisions/031](../docs/decisions/031-api-docs-page.md))                |
