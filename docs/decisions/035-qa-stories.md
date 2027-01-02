# 035 — QA stories instead of integration stories

- **Status:** decided
- **Date:** 2027-01-02
- **Issue:** #47
- **Related requirements:** NFR-7, NFR-13

## Context
[028](028-contract-first-parallel-tracks.md) added one integration story per group of features, to turn the mocks off and fix what didn't match. There is nothing to turn off: `npm run dev` already uses the backend, and the mocks stay for `npm run dev:mocks` ([033](033-switching-the-mocks-on.md)). What those stories did is test the group by hand, which deserves to be done thoroughly. No automated test runs the whole app until E8 ([009](009-post-deployment-testing-tools.md)).

## Options
**When to test**
1. **Once per epic** — one session, but problems pile up until the end.
2. **Once per group of features** — problems appear early, with a few more stories.

**Findings**
1. **The tester fixes the small ones** — fewer issues, but it ends up checking its own work.
2. **The tester only reports them** — every fix goes through a story, a review and a PR like any other change.

**Where the report goes**
1. **A file in the repo** — versioned, but it describes one moment, which docs don't.
2. **A comment on the QA issue** — next to the criteria it answers.

## Decision
Option 2 in the three cases. A Story labelled `mode:qa` per group, run by the `qa-tester` agent, reports on its issue and files each finding as a `Bug`. How it works is in [process.md](../process.md#qa-stories).

The agent drives the UI with a headless browser, which gives real phone and desktop viewports. It installs it outside the repo, so neither project gets a dependency.

## Consequences
- Comparing the mocks with the backend is now part of QA, and a difference is a bug like any other.
- A bug that blocks the release is a sub-issue of the epic, which can't close before it.
- The app uses fixed ports, so only one QA session can run at a time.
- The scenarios are not kept as automated tests. The test layers planned for E8 are separate.
