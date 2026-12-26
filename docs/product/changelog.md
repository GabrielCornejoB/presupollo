# Requirements changelog

Every change to the requirements catalog, the roadmap mapping, or the target domain model gets a line here: date, what changed, why, and the IDs affected. Newest first.

## 2026-12-22 — Sample data until E8, and a docs cleanup

- **NFR-7:** until the app is deployed (E8), releases are tried with sample data instead of real data. Reason: before E8 there are no backups and the app only runs on my PC. The scope section and `process.md` say the same.
- `process.md`: only the epic has to be usable end to end, so a story may cover just the backend or the frontend. Each epic starts with the design stories it needs.
- Roadmap: E1 links its epic (#26). **TX-4** and **CAT-1a** stay mapped to E1, with notes on the parts E2, E3, E6 and E10 add.
- **NFR-13:** backend unit tests also cover the HTTP and persistence logic (handlers, middlewares, routers, mappers and repository adapters), with mocks and no server or database. The code already did this; the requirement still said domain and services only.
- **NFR-6** reworded to match [decision 022](../decisions/022-currency-decimals.md): COP is stored with two decimals. **DEP-6** now points to NFR-14 for the smoke and E2E tests. Neither changes what is required.
- `domain-model.md` is gone: the decided model, with its rules, is now [data-model.md](../diagrams/data-model.md), and the target model with its notes is [target-data-model.md](../diagrams/target-data-model.md). They sit in [docs/diagrams/](../diagrams/README.md), next to new class and flow diagrams. No table or rule changed.
- `process.md`: classes are designed, in the class diagrams, before the stories that code them start.
- Done in #30.

## 2026-12-22 — E1 data model

- Domain model: added `name_key` to `PAYMENT_METHOD`, `CATEGORY_GROUP` and `CATEGORY`, for names that are unique ignoring case and extra spaces, with category names unique across all groups (**CAT-1**, **CAT-2**, **CAT-3**, [decision 023](../decisions/023-unique-names.md)).
- Domain model: transaction amounts are above zero, and `description` is nullable (**TX-2**). *Uncategorized* belongs to *Ungrouped* and can't be moved (**CAT-1c**).
- Domain model: each currency is stored with its ISO 4217 decimals, so COP has two (**NFR-6**, [decision 022](../decisions/022-currency-decimals.md)). The E1 plan had stored COP without decimals; keeping centavos makes USD to COP conversions exact.
- `domain-model.md` split into a binding **decided model** (the four E1 tables, with their constraints and indexes) and a non-binding **target model** for later epics, so it's clear which part the code must follow.
- Designed in #28. **PM-4** is unchanged: every transaction references one payment method, a seeded default account in E1.

## 2026-12-21 — Group colors and category icons

- Added **CAT-6** and **CAT-7**: each category group has a color and each category an icon, both chosen from a fixed set. A category takes its group's color. Mapped to E1, because adding them before the category tables exist avoids a later migration and rebuilding the category screens.
- Domain model: added `color` to `CATEGORY_GROUP` and `icon` to `CATEGORY`.

## 2026-12-21 — Daily balance in the transaction list

- Added **TX-6**: the transaction list shows each day's balance, income minus expenses. It came up while designing the E1 mockups. Mapped to E2, because without income it would only be the day's expenses.

## 2026-12-21 — How currencies are told apart is an open question

- Added open question 3: the E1 mockups show COP with a plain `$`, so E6 must define how COP and USD amounts are told apart before it starts (**TX-5**, **FX-1**).

## 2026-12-12 — Deploying with a Docker image is no longer decided

- Rewrote **NFR-11**: Docker is required to run the backend and database locally; how the backend is deployed is decided in E8 and may not use a Docker image, in which case the Dockerfile is removed from the repo. Previously the same backend image had to be used for deployment. Reason: hosting isn't chosen yet, and options such as serverless functions don't run an image. See [decision 015](../decisions/015-backend-docker-image.md).
- Reworded **DEP-7** and decision **D16** to match: pre-prod runs the same backend build as production, whatever form it takes.

## 2026-12-11 — Unit tests are logic-only

- Rewrote **NFR-13**: frontend unit tests cover TypeScript logic only, with no component or DOM tests (previously "logic, components"), and backend unit tests cover the domain rules and services, with no HTTP-layer tests. Unit tests are granular and black-box, with every dependency mocked and no I/O. Reason: screens, routes, request validation and persistence are covered by the UI and integration tests that run against a deployment (NFR-14), so unit tests stay small and fast. See [decision 008](../decisions/008-testing-tools.md).

## 2026-12-10 — Multi-language UI

- Added section 4.12 with **I18N-1** to **I18N-3**: the UI can be shown in several languages, English by default and as fallback, and I can switch language from the app. Added decision **D19**. Languages to start: English and Spanish. Decision record 002 (frontend framework) now weighs i18n support. Mapped to E1, so every screen uses translations from the first one.

## 2026-12-10 — E0 slimmed down: unit tests only, no release

- Split **NFR-13**: it now covers only unit tests on backend and frontend in CI, and CI never deploys. Stays in E0.
- Added **NFR-14**: smoke, integration, UI and E2E tests after every deployment, previously part of NFR-13. Mapped to E8, since there is nothing to deploy to before then. The *Pending (E0)* notes on the test environment are now *Pending (E8)*.
- Decision record 008 narrowed to unit testing tools; the options for the other layers moved to a new open record 009.
- E0 has no GitHub Release: it only sets up decisions and prerequisites and has nothing to use. Release steps are a checklist in each epic issue, not a story. Added decision **D18**.

## 2026-12-10 — Testing strategy and pre-prod environment

- Added **NFR-13**: automated tests at every layer: unit tests on backend and frontend; smoke tests on backend and frontend after every deployment, before any other test against it; backend integration tests against the deployed API and a real database; frontend UI tests against the deployed frontend with mocked backend calls; and automated end-to-end tests of the whole solution. CI only integrates PRs and never deploys; the post-deployment pipeline and the environment the integration, UI and E2E tests run against are pending, to be defined in E0. Previously the frontend only had component/smoke tests and end-to-end checks were manual. Mapped to E0.
- Added **DEP-7**: a pre-prod environment alongside production, with its own test-only data, same protection as production, and near-free. Mapped to E8.
- Rewrote **DEP-6**: a merge deploys to pre-prod first, the smoke and E2E tests run there, production gets the same build only after they pass, and production is smoke-tested after the deploy. Previously a merge deployed straight to production.
- Added decision **D17** (local, pre-prod and prod environments). Roadmap goals for E0 and E8 updated.

## 2026-12-10 — No container for the frontend

- Rewrote **NFR-11**: only the backend and database run in `docker compose`. The frontend is a client-side rendered static build, run locally with its dev server and served as static files once deployed. Previously every component, frontend included, had to run as a Docker image. Reason: a CSR app needs no server of its own, and static hosting is cheaper (NFR-12, DEP-1). See [decision 007](../decisions/007-frontend-hosting.md).
- Updated the section 4.10 intro and decision **D16** to match.

## 2026-12-10 — Settling USD charges with the bank's rate or COP amount

- Rewrote **CC-7**: when paying the card, I enter either the exchange rate the bank applied or the COP amount it charged for the USD part, and the app calculates the other. Settled charges and their statement show the real rate and COP value, marked as paid. Previously only the COP amount could be entered and showing the real rate wasn't required.
- **FX-6** now points to CC-7 for the settled values. Scenario 4 rewritten to match.

## 2026-12-10 — Export to CSV

- Added **EXP-1** and **EXP-2**: export transactions to CSV, with the transaction list filters, complete rows and exact amounts. Section 4.11 renamed to *Import & export*.
- Roadmap: E12 renamed to *Import & export* and now also covers EXP-1 and EXP-2.

## 2026-12-10 — Import from my previous app

- Added section 4.11 with **IMP-1** to **IMP-5**: importing transactions from my previous budgeting app's CSV export. The format is not defined yet (open question 2, IMP-2).
- Clarified the out-of-scope note: importing *bank statements* stays out of scope; importing from my previous app is in scope.
- Roadmap: new epic E12 Import from my previous app, last in the order; can move up once E2 is done.

## 2026-12-10 — "Set aside" check on card purchases

- Added **CC-8**: a checkmark on each credit card expense to mark that I already set aside money in my savings account for it. Visual only; it never moves money or changes balances. Mapped to E5 Credit cards.
- Domain model: added `set_aside` to `TRANSACTION`.

## 2026-12-10 — Pockets removed

- Removed Pockets (bank "bolsillos") from the product. **Removed IDs:** POC-1, POC-1a, POC-2, POC-3, POC-4, POC-4a, POC-4b, POC-5, BUD-6. Removed decision D1 (card reserve Pocket). These IDs are not reused.
- Edited to drop Pocket references: the vision, the glossary (*Pocket* term, *Savings account*, *Category group*), TX-3 (transfers), CAT-3a (deleting a group), CC-6 (card payments), D9 (what gets deleted instead of archived). Removed the "Pocket check" scenario.
- Requirements sections after 4.3 renumbered (4.5 → 4.4, …); requirement IDs unchanged.
- Domain model: removed the `POCKET` entity and the `pocket_id` fields on `CATEGORY_GROUP` and `TRANSACTION`.
- Roadmap: removed epic E7 Pockets. Later epics renumbered before any epic issue existed: Dashboard E7, Deploy to the cloud E8, Mobile app & offline E9, Subcategories & receipts E10, Automatic capture E11.

## 2026-12-06 — Initial spec restructured

- Split the single `SPEC.md` into `vision-and-requirements.md` (the "what"), `domain-model.md` (target model), and `roadmap.md` (epic index). Work tracking moved to GitHub Issues and Projects.
- Replaced the old technical phases (backend first, UI later) with epics delivered as usable vertical slices (NFR-7 rewritten).
- Sliced the former "core" phase into E0 Foundations, E1 Log my spending, and E2 Accounts & money movement. Budgets split into E3 basics and E4 complete.
- Added deployment requirements DEP-1 to DEP-6, including minimal single-user access protection (DEP-5).
- Added NFR-11 (Docker-first) and NFR-12 (low running cost). Rewrote NFR-8 (stack constraints) and NFR-9 (no login locally, minimal protection once deployed).
- Subcategories are now informational only and moved entirely to E11 (CAT-4, BUD-2b1).
- Removed phase tags from requirement text; the roadmap is now the only place that says when something is built.
- Resolved open questions moved into a Decisions log (D1–D16).
