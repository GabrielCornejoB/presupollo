# 029 — Sample data stays local

- **Status:** decided
- **Date:** 2026-12-26
- **Issue:** #32
- **Related requirements:** CAT-1, CAT-3, NFR-7, DEP-7

## Context
Until E8, the app is tried with sample data (NFR-7), so a clean local database should start with some. It must never reach the database with my real data. Pre-prod and production will run the same migrate step ([016](016-migrations-as-a-separate-step.md)), and possibly the same image, so the code alone can't tell where it is running.

## Options
**How to load it**
1. **A migration** — runs everywhere, production included.
2. **A separate command that I run by hand** — can't load by accident, but a clean `docker compose up` gives an empty app.
3. **The migrate step, behind a setting that is off by default** — loads by itself locally, and any other environment has to ask for it.

**What happens when it loads again**, which is on every `docker compose up`
1. **Overwrite the sample rows** — always the same data, but it undoes my edits.
2. **Load only into an empty database** — keeps edits, but sample data added by later stories never reaches an existing database.
3. **Insert only the rows that are missing, by fixed id** — keeps edits and picks up new rows, as built-in rows already do.

## Decision
Option 3 in both.

- `LOAD_SAMPLE_DATA` is `false` by default. Only the `migrate` service in `docker-compose.yml` sets it to `true`; the image doesn't set it. Any value other than `true` or `false` stops the migrate step.
- A deleted sample row still has its id in the table (NFR-4), so it isn't inserted again.
- A sample row is skipped if a live record already has its name. A sample category is also skipped if its group is deleted or was skipped itself.
- To start over, delete the local database. The steps are in the [README](../../README.md#sample-data).

## Consequences
- An environment that doesn't know about the setting is safe: forgetting it means no sample data.
- `npm run db:migrate` without Docker loads no sample data unless `.env` turns it on.
- Changing a sample row in the code doesn't change databases that already have it.
- There is no way to remove only the sample data.
- `docker-compose.yml` must stay for local use only. If E8 deploys with Compose, it needs its own file.
