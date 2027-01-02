# 034 — Sample expense dates follow the day they are loaded

- **Status:** decided
- **Date:** 2026-12-26
- **Issue:** #33
- **Related requirements:** TX-4, NFR-7

## Context
The sample data includes expenses, and the expense list opens filtered to the current month. Their dates decide whether a new local database shows anything.

## Options
1. **Fixed dates** — the same data on every machine, but after a few weeks the current month is empty.
2. **Dates counted back from the day they are loaded** — the current month has expenses, but two databases loaded on different days differ.

## Decision
Option 2. Each sample expense says how many days ago it happened, over the last three months, and gets its date when it is inserted. Like other sample rows ([029](029-sample-data-stays-local.md)), it is inserted only when missing.

## Consequences
- Dates never move after the first load, so an old local database ends up with an empty current month. Deleting the database brings recent ones.
- A sample expense added to the code later is dated from the day it reaches a database.
- The date is the UTC one, which in the Colombian evening is already tomorrow.
