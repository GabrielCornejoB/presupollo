# Roadmap

> **Proposed order, to be confirmed.** This is only an index of epics: what each one delivers and which requirement IDs it covers. Work items, priorities, estimates and status live in GitHub (Issues + Projects), not here. Each epic links to its GitHub epic issue.

Every requirement ID in [vision-and-requirements.md](vision-and-requirements.md) belongs to exactly one epic. When an ID moves, update this file and add a line to [changelog.md](changelog.md).

```mermaid
flowchart LR
  E0[E0 Foundations] --> E1[E1 Log my spending] --> E2[E2 Accounts & money movement] --> E3[E3 Budgets basics] --> E4[E4 Budgets complete]
  E4 --> E5[E5 Credit cards] --> E6[E6 USD & exchange rates] --> E7[E7 Dashboard]
  E7 --> E8[E8 Deploy to the cloud] --> E9[E9 Mobile app & offline] --> E10[E10 Subcategories & receipts] --> E11[E11 Automatic capture] --> E12[E12 Import & export]
```

| Epic | Goal | Requirement IDs | GitHub epic |
|---|---|---|---|
| **E0 Foundations** | Everything needed to start building: stack decisions, repo layout, Docker Compose, CI on GitHub Actions, a sync-ready starting data model, API conventions, unit tests in CI, and a walking skeleton (backend + UI + DB running locally). No release: there is nothing to use yet. | NFR-4, NFR-6, NFR-7, NFR-8, NFR-9, NFR-11, NFR-12, NFR-13 | [#4](https://github.com/GabrielCornejoB/presupollo/issues/4) |
| **E1 Log my spending** | Record expenses and see them. Categories with icons and groups with colors, one default account, expense CRUD, and a filterable list. The UI is in English and Spanish from its first screens. | TX-1, TX-2, TX-4, CAT-1, CAT-1a, CAT-1b, CAT-1c, CAT-2, CAT-3, CAT-3a, CAT-6, CAT-7, PM-4, I18N-1, I18N-2, I18N-3 | [#26](https://github.com/GabrielCornejoB/presupollo/issues/26) |
| **E2 Accounts & money movement** | Several cash and savings accounts with balances and archiving; income and transfers, with the balance of each day in the list; the To review screen. | PM-1, PM-2, PM-3, PM-5, TX-3, TX-6, CAT-5 | _TBD_ |
| **E3 Budgets basics** | Monthly and yearly budgets per category, with a default period type per category and budget vs. actual. | BUD-0, BUD-1, BUD-1a, BUD-1b, BUD-2, BUD-2a, BUD-2b, BUD-2c, BUD-3, BUD-5 | _TBD_ |
| **E4 Budgets complete** | Reimbursements, income budgets, group caps, period closing with no rollover, and history. | BUD-1c, BUD-1d, BUD-1e, BUD-2d, BUD-2e, BUD-2f, BUD-2g, BUD-2h, BUD-7, BUD-8, BUD-9, BUD-10 | _TBD_ |
| **E5 Credit cards** | Cards with statement cycles, due dates, amount to pay in COP, card payments, and a "set aside" check on card purchases. | CC-1, CC-2, CC-3, CC-6, CC-8 | _TBD_ |
| **E6 USD & exchange rates** | USD charges, automatic TRM, estimates, and settlement with the real COP amount. | TX-5, FX-1, FX-2, FX-3, FX-4, FX-5, FX-6, FX-7, FX-8, CC-4, CC-5, CC-7, BUD-4, NFR-10 | _TBD_ |
| **E7 Dashboard** | Analytics endpoints and a separate dashboard section with charts. | REP-1, REP-2, DASH-1, DASH-2, DASH-3, DASH-3a, DASH-4, DASH-5, DASH-6, DASH-7, DASH-8, DASH-9 | _TBD_ |
| **E8 Deploy to the cloud** | Run it for real on near-free hosting, with persistent data, backups, HTTPS, single-user protection, a pre-prod environment, the post-deployment tests (smoke, integration, UI, E2E), and CD that runs the smoke and E2E tests on pre-prod before deploying to production, then smoke-tests production. | DEP-1, DEP-2, DEP-3, DEP-4, DEP-5, DEP-6, DEP-7, NFR-14 | _TBD_ |
| **E9 Mobile app & offline** | Installable PWA, offline queue, multi-device sync, and conflict handling. | NFR-1, NFR-2, NFR-3, NFR-5 | _TBD_ |
| **E10 Subcategories & receipts** | Subcategories, receipt-style line items, subcategory breakdowns and reports. | CAT-4, RCPT-1, RCPT-2, RCPT-3, RCPT-4, REP-3, BUD-2b1 | _TBD_ |
| **E11 Automatic capture** | Transactions created from bank email, SMS and Apple Wallet notifications, categorized by the decision model, deduplicated, with review. Plus an MCP server. | AUTO-1, AUTO-2, AUTO-3, AUTO-4, AUTO-5, AUTO-6, AUTO-7, AUTO-8, AUTO-9, AUTO-10, AUTO-10a, AUTO-10b, AUTO-11, AUTO-11a, AUTO-12, AUTO-13 | _TBD_ |
| **E12 Import & export** | Import my transaction history from my previous budgeting app's CSV export (with a preview, mapping of unknown categories and accounts, and no duplicates), and export my transactions to CSV. | IMP-1, IMP-2, IMP-3, IMP-4, IMP-5, EXP-1, EXP-2 | _TBD_ |

## Notes on the order

- **E5 and E6 can move up.** USD charges on credit cards are the biggest pain point with my current app, so they could come right after E2.
- **E8 can move up.** Deploying earlier means I can use the app on my phone sooner. It only needs E0 and a useful slice (e.g. E1–E2) first.
- **E1 assumes a single default account.** E2 turns that into real payment methods; PM-4 is introduced in E1 and extended to transfers in E2.
- **Two E1 requirements are finished by later epics**, because they depend on things E1 doesn't have:
  - **TX-4** (list filters): E1 has date range, category and group. E2 adds the payment method filter and E6 the currency filter.
  - **CAT-1a** (warning before deleting a category): E1 counts transactions. E3 adds the budget lines and E10 the subcategories.
- **E12 can move up, but not before E2.** It is not a priority, but it needs categories, payment methods, income and transfers to exist. The import CSV format (IMP-2) must be defined before it starts. Export doesn't depend on that, so it could be split out and shipped earlier if wanted.
- **The To review screen (CAT-5)** is built in E2 for uncategorized transactions and gains the "unsure" section in E11.
