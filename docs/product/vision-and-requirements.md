# Presupollo — Vision and Requirements

> Personal finance app for tracking transactions, managing accounts and credit cards (including USD charges paid in COP), and budgeting by category.

This document describes **what** Presupollo should do. It is phase-neutral: it does not say when something is built. [roadmap.md](roadmap.md) maps each requirement ID to an epic, and the work itself is tracked in GitHub. When a requirement changes, update it here and add an entry to [changelog.md](changelog.md).

Owner and only user: me.

---

## 1. Vision

Presupollo should mirror how my money actually lives in the bank, so that the numbers in the app and the numbers in my banking app match. It should:

- Record every transaction with the payment method it was made with.
- Budget spending (and expected income) per category, per month or per year.
- Handle credit cards properly: statement cycles, due dates, amount to pay, and charges in USD that are only converted to COP on payment day.

---

## 2. Scope

### In scope
- A single user: me. No multi-user accounts. Once the app is deployed to the internet, it is protected by a minimal single-user login (DEP-5).
- Delivered in **usable vertical slices**: each epic ships its features end to end (backend, API, and a simple web UI), so every release can be tried and give feedback (NFR-7).

### Out of scope (for now)
- Multiple users and shared budgets.
- Bank integrations or importing bank statements. (Importing from my previous budgeting app is in scope, see §4.11.)
- Investments, loans, and net-worth tracking.

---

## 3. Glossary

| Term | Meaning |
|---|---|
| **Transaction** | A single money movement: an expense, an income, or a transfer. |
| **Payment method** | Where a transaction happened: cash, a savings account, or a credit card. |
| **Savings account** | A bank account that holds money. |
| **Credit card** | A payment method with a statement cycle, a due date, and an amount owed. It can carry charges in foreign currency. |
| **Statement (cycle)** | The period between two closing dates of a credit card. Charges in that period are paid together. |
| **Category** | What a transaction was for, e.g. Groceries or Drinks & Food. Spending and income categories are kept separate. |
| **Category group** | A set of spending categories, e.g. Home, Personal, or Fun & Hangouts. |
| **Subcategory** | An optional finer level inside a category, e.g. Groceries → Fruit or Clothing → Shoes. Informational only, never budgeted. |
| **Line item** | One row of a receipt-style breakdown of a transaction, with a subcategory and an amount. |
| **Period type** | A configurable budget interval, e.g. monthly or yearly, later bi-monthly or quarterly. Defined by a unit, a length and an anchor date. |
| **Budget** | A spending and income plan for one period of a period type (e.g. Monthly · Nov 2026). It holds budget lines. Every expense draws from exactly one period type. |
| **Budget line** | A planned amount for one category inside a budget. Budgets are set per category only, never per subcategory. |
| **To review** | The screen that collects transactions I still need to sort out: uncategorized ones and automatic ones the app was unsure about. |
| **Base currency** | COP. All reports and budgets are expressed in it. |
| **TRM** | Colombia's official USD→COP reference rate, published daily. |

---

## 4. Functional requirements

IDs are stable. Use them in GitHub issues, commits, and epic docs.

### 4.1 Transactions
- **TX-1** Create, edit, and delete transactions.
- **TX-2** Required fields: amount, currency, date, category, payment method. Optional field: description.
- **TX-3** Three distinct transaction types:
  - `expense`: money going out (a purchase).
  - `income`: money coming in. It can be **general income** (salary, interest), which has no effect on spending lines, or a **refund/reimbursement** tied to a spending category, which offsets that category's spending (see BUD-2d).
  - `transfer`: money moving between my own payment methods (e.g. moving money to a savings account, paying a credit card). Transfers never count as spending or income.
- **TX-4** List transactions, newest first. Filter by date range, category, category group, payment method, and currency.
- **TX-5** A transaction in a foreign currency stores its original amount and currency. Its COP value is either **estimated** (from the current rate) or **settled** (the actual amount charged). See §4.5.
- **TX-6** The transaction list shows the **balance of each day** next to its date: that day's income minus its expenses, in COP. Transfers don't count (TX-3).

### 4.2 Categories
- **CAT-1** Create, rename, and delete categories. There is **no archiving**: one simple behavior. A category I keep using is renamed, or I create a new one; deleting is meant for categories created by mistake or no longer wanted, and it is intentionally simple.
- **CAT-1a** **Deleting a category in use.** Deletion is allowed even if transactions use the category, but first show a warning with the impact, e.g. "42 transactions will become *Uncategorized*. 2 budget lines and 3 subcategories will be removed." Deletion happens only after I confirm.
- **CAT-1b** On confirmation, every transaction in the deleted category is moved to the system category **Uncategorized**, and its subcategory is cleared. Nothing else on the transaction changes. The category's budget lines are removed from every period, past and current, and past period results are recalculated: that spending now shows as uncategorized/unbudgeted in the month (or year) it happened. No extra logic tries to preserve the old category's history; if I want it split into new categories (e.g. *Books* → *Comic books* and *Other*), I re-categorize those transactions manually from the To review screen.
- **CAT-1c** **Uncategorized** is a built-in category: it always exists and cannot be renamed or deleted. Spending in it shows as unbudgeted (BUD-2b). Uncategorized transactions appear on the **To review** screen (CAT-5) so I can re-categorize them.
- **CAT-2** Every spending category belongs to exactly one category group.
- **CAT-3** Create, rename, and delete category groups (no archiving).
- **CAT-3a** Deleting a group shows a warning first. On confirmation, its categories move to the built-in group **Ungrouped** (which can't be renamed or deleted) and keep their transactions. The group's budget cap is removed. I can then move those categories to another group.
- **CAT-4** A category can optionally have subcategories (§4.7), and a transaction can optionally carry one subcategory. Subcategories are **informational only**: they show *how* a category's money was spent and are never budgeted.
- **CAT-5** **To review screen.** One dedicated screen, separate from the transaction list, collects every transaction I still need to sort out:
  - **Unsure:** automatic transactions the decision model wasn't confident about (`needs_review`), shown with its suggested categories.
  - **Uncategorized:** transactions in the Uncategorized category, whether from a deleted category, a failed decision call, or saved without a category.
  - From the screen I can set the category (and subcategory and period type), confirm, or discard, one at a time or several at once (e.g. select 5 transactions → Groceries).
  - A transaction leaves the screen once it has a real category and is confirmed.
  - The app shows a badge with the number of pending items, so I know there is something to sort.
- **CAT-6** **Group colors.** Every category group has a color that I choose from a fixed set. Its categories take that color, so moving a category to another group changes its color. A new group starts with a color no other group uses, if there is one. **Ungrouped** is always grey and its color can't be changed.
- **CAT-7** **Category icons.** Every category has an icon that I choose from a fixed set, shown on its group's color (CAT-6) wherever the category appears. A new category starts with a generic icon. **Uncategorized** has its own icon, which can't be changed.

### 4.3 Payment methods
- **PM-1** Register payment methods of three kinds: `cash`, `savings_account`, `credit_card`.
- **PM-2** Common fields: name, kind, institution (bank name, optional for cash), default currency, archived flag.
- **PM-3** Cash and savings accounts track a running balance: an opening balance plus transactions.
- **PM-4** Every transaction references exactly one payment method. A transfer references a source and a destination.
- **PM-5** **Archiving applies only to payment methods** (cash, savings accounts, credit cards), e.g. when I replace this year's credit card with a new one next year. An archived payment method keeps all its transactions, statements, and history and stays visible in reports, but it can't be picked for new transactions and is hidden from the main lists. It can be unarchived. A payment method with transactions can't be deleted; one with none can.

### 4.4 Credit cards
- **CC-1** Extra fields: statement closing day, payment due day (or days after closing), credit limit (optional), and the currencies the card accepts (COP, USD).
- **CC-2** Group charges into statement cycles based on the closing day.
- **CC-3** For the current and next statements, show the closing date, the due date, and the **amount to pay in COP**.
- **CC-4** Amount to pay = COP charges + (USD charges × current USD→COP rate) − payments and credits already applied. The USD part is labelled as an estimate.
- **CC-5** Show the USD subtotal separately: "USD 10.00 ≈ COP 38,500 at today's rate".
- **CC-6** Record a card payment (a transfer from a savings account to the card) with the **actual COP amount** the bank charged.
- **CC-7** **Settling USD charges.** When a payment covers USD charges, I enter what the bank tells me for them, either one:
  - the **exchange rate** the bank applied: the app calculates the COP value (USD amount × rate, rounded to the nearest minor unit); or
  - the **COP amount** the bank charged for the USD part: the app calculates the rate (COP amount ÷ USD amount).

  The rate and real COP value are stored on each settled charge; when one COP amount covers several charges, their COP values add up exactly to it. From then on, reports and budgets use the real value instead of the estimate, and the charge and its statement **show the real rate and COP value, marked as paid**, instead of the TRM estimate.
- **CC-8** **"Set aside" check.** Every credit card expense has a checkmark I tick once I have set aside money in my savings account to pay for it. It is a visual reminder only: ticking or unticking it never moves money, creates transactions, or changes any balance, budget, or amount to pay. I can tick and untick it at any time.

### 4.5 Currency & exchange rates
- **FX-1** Base currency is COP. Supported transaction currencies are COP and USD to start, with the design open to more.
- **FX-2** Fetch the USD→COP rate automatically from a free external service. No manual rate entry is needed.
- **FX-3** Candidate source: Colombia's official **TRM**, published by the Superintendencia Financiera on datos.gov.co. It is free, needs no API key, and is updated daily. Verify the exact dataset and endpoint during implementation.
- **FX-4** Cache rates per date. Fetch at most once a day, and fall back to the last known rate when offline or when the service fails, showing the date of the rate used.
- **FX-5** Keep a history of fetched rates so estimates can be recalculated and audited.
- **FX-6** Note: banks apply their own rate and fees, so the TRM estimate will not match exactly. The rate and COP amount settled through CC-7 are the source of truth.
- **FX-7** USD charges stay unconverted through statement closing. The bank converts them on the payment date, so until a payment is recorded, the estimate is recalculated with the latest available TRM, and the statement's closing date has no effect on the rate.
- **FX-8** No bank markup or spread is applied for now: estimate = USD amount × TRM.

### 4.6 Budgets
I run two separate budgets: a **monthly budget** for recurring, everyday spending (groceries, food & drinks) and a **yearly budget** for less frequent spending I plan over the year (clothes, for example). Every expense draws from one of them. Categories are global and do not belong to a budget, so the same category can have lines in both.

**Budgets and lines**
- **BUD-0** **Period types are data, not hard-coded.** A *period type* is defined by a unit (`day`, `week`, `month`, `year`), a length (how many units), and an anchor (when the first period starts). New period types can be added without code or schema changes:

  | Period type | Unit | Length | Example periods |
  |---|---|---|---|
  | Monthly *(seeded)* | month | 1 | Nov 2026, Dec 2026 |
  | Yearly *(seeded)* | year | 1 | 2026, 2027 |
  | Bi-monthly *(later)* | month | 2 | Jan–Feb 2026, Mar–Apr 2026 |
  | Quarterly *(later)* | month | 3 | Q1 2026, Q2 2026 |
  | Semi-annual *(later)* | month | 6 | H1 2026, H2 2026 |

  Monthly and yearly are the two period types seeded at first. All the budget logic (assigning an expense to a period, closing periods, under/overspend results, dashboards) works on any period type generically, never on `if monthly … else yearly`.
- **BUD-1** A **budget** belongs to one period type and has one instance per period (e.g. *Monthly · Nov 2026*, *Yearly · 2026*, later *Quarterly · Q1 2026*). The period's start and end dates are computed from the period type.
- **BUD-1a** A budget contains **budget lines**. Each line targets a **category** (never a subcategory) and has a planned amount in COP. Example: the monthly budget has *Groceries: 1,200,000* and *Clothing: 50,000*, and the yearly budget has *Clothing: 2,000,000*.
- **BUD-1b** Categories are global. One category can have lines in any number of period types (e.g. monthly and yearly), or none.
- **BUD-1c** **Group caps (optional).** A budget can also set an optional cap per category group, e.g. *Monthly › Home: 2,000,000*. Category lines remain the main budgeting unit; the group cap is a planning ceiling on top of them.
- **BUD-1d** **Allocation check while planning.** While adding category lines under a capped group, show allocated vs. cap and what is left to allocate (e.g. Home cap 2,000,000 = Mortgage 1,000,000 + Groceries 500,000, so 500,000 is unallocated). Warn when the category lines add up to more than the cap. This is a warning, not a block.
- **BUD-1e** **Group tracking.** Group spending = the sum of its categories' spending in that budget. Show it against the group cap if one is set, otherwise against the sum of its category lines.

**Which budget an expense draws from**
- **BUD-2** Every expense is assigned to exactly one **period type** (at first, monthly or yearly). It counts only against that budget and is never counted twice: an expense recorded on the monthly budget adds nothing to the yearly budget, even when the same category has a yearly line, and the reverse is also true.
- **BUD-2a** Each category has a **default period type**, e.g. Groceries → monthly, Clothing → yearly. A new transaction takes that default, and I can override it per transaction (e.g. a pair of socks put on the monthly budget even though Clothing defaults to yearly).
- **BUD-2b** An expense counts against its category's line in the budget of its period type, whatever its subcategory. If that category has no line in that budget, it shows as **unbudgeted** spending.
- **BUD-2b1** **Subcategory breakdown (informational only).** Each category line can be expanded to show how its spending splits across subcategories, e.g. *Clothing 50,000: socks 15,000, t-shirts 35,000*. Nothing is enforced per subcategory.
- **BUD-2c** An expense counts in the period of its period type that contains its date (e.g. a yearly expense in the 2026 instance, a quarterly one in Q2 2026).
- **BUD-2d** **Reimbursements offset spending.** An income transaction with a spending category and a period type (e.g. a friend paying me back for their share of a dinner) reduces the amount spent on that budget line. Spent = expenses − reimbursements on the line. Example: Fun & Hangouts monthly line of 500,000. I pay a 200,000 dinner, then a friend sends me 50,000. Spent is 150,000 and remaining is 350,000.
- **BUD-2e** General income (salary, side business, etc.) uses **income categories**, kept separate from spending categories. It never reduces spending lines.

**Income budgets**
- **BUD-2f** Budgets also hold **income lines**: an expected amount per income category, for any period type (e.g. *Monthly › Salary: 10,000,000*, *Yearly › Side business: 24,000,000*). Each income category has a default period type, overridable per transaction, just like spending.
- **BUD-2g** Income progress: for each income line, show expected, received so far, missing amount, and % reached, and mark the line as **reached** once received ≥ expected. Received above expected shows as a surplus.
- **BUD-2h** Each budget shows a summary: expected income vs. planned spending (is the plan balanced?), and actual income vs. actual spending (net for the period).

**Tracking**
- **BUD-3** Budget vs. actual for each budget separately, with income lines and spending lines shown in their own sections: the monthly view (budgeted, spent, remaining, % used per line, rolled up per category group) and the yearly view (the same, plus how much of the year has passed vs. how much of the yearly line is used).
- **BUD-4** Foreign-currency spending counts at its settled COP value if available, otherwise at its estimated value, with estimated amounts marked.
- **BUD-5** Copy the budgets from one period to the next.

**Closing a period (no rollover)**
- **BUD-7** **No rollover.** Every period starts fresh from its planned amounts. Leftover money does not increase next period's budget, and overspending does not reduce it. (Groceries 500,000 with 400,000 spent → next month is still 500,000.)
- **BUD-8** **Period result.** When a period ends, record the result of each line, group, and the whole budget: planned, actual, and the difference, labelled **underspent** (money left over) or **overspent** (money I had to cover from elsewhere). For income lines: expected vs. received, labelled surplus or shortfall.
- **BUD-9** **Closing summary.** At the end of each month (and year) show total underspent, total overspent, and the net. Example: "November: underspent 320,000 across 6 lines, overspent 150,000 across 2 lines, net 170,000 left over. Overspending had to be covered from another source."
- **BUD-10** **History.** Keep the results of past periods so I can review month by month and see an annual roll-up: per line and per group, how much was under- or overspent over the year in total, and which lines are consistently over or under (useful for adjusting next year's planned amounts).

### 4.7 Subcategories & receipt line items
- **RCPT-1** Any category can define subcategories, e.g. Groceries: fruit, meat, grains, cleaning supplies; Clothing: shoes, t-shirts, hoodies, underwear.
- **RCPT-2** Line items are optional on any transaction. A transaction can be split into items, each with a description, a subcategory, and an amount (e.g. a 50 purchase: chicken 10, fruit 5, pasta 6, …).
- **RCPT-3** Validation: line items must not add up to more than the transaction total. Any unassigned remainder is shown as "Other".
- **RCPT-4** Reports by subcategory: spending per subcategory over time, within a category.

### 4.8 Analytics & dashboard
The dashboard is its own section of the app, separate from the transaction list and the budgets screen. It is where I look at how I'm spending over time.

**Reports (data the backend exposes)**
- **REP-1** Spending per category and category group for a period.
- **REP-2** Spending per payment method.
- **REP-3** Breakdown by subcategory.

**Dashboard (charts and analytics)**
- **DASH-1** Monthly spending by category: for a selected month, how much went to each category and group.
- **DASH-2** Trend over time: spending per month for the last N months, in total and per category or group, to see whether a category is going up or down.
- **DASH-3** Budget vs. actual: budgeted vs. spent per category and group for the current month and the current year, shown separately for the monthly and yearly budgets, with how much is left and what's over.
- **DASH-3a** Under/overspend history: per month, the net under- or overspent per line and group, plus the yearly total (BUD-8 to BUD-10).
- **DASH-4** Income vs. expenses per month, and the net difference. Expected vs. received income per income category (monthly and yearly).
- **DASH-5** Spending per payment method, including how much is on each credit card.
- **DASH-6** Top categories and top merchants/descriptions for a period.
- **DASH-7** Filters on every chart: period (month, year, custom range), category, group, and payment method.
- **DASH-8** All amounts are shown in COP. Unsettled USD charges count at their estimated value and are marked as estimates.
- **DASH-9** The backend exposes aggregated analytics endpoints (e.g. `GET /analytics/spending?groupBy=category&period=2026-11`), so charts don't have to download and sum every transaction on the device.

### 4.9 Automatic transaction capture
Manual entry stays the main way to add transactions. This feature adds automatic entry points, because my bank has no public API or MCP but does send a notification for every transaction.

**Entry points**

My bank notifies every transaction through three channels: **email**, **SMS**, and an **Apple Wallet notification** on my phone when I pay with Apple Pay. All three are supported, and they all post to the same endpoint.
- **AUTO-1** A single **ingestion API endpoint** (e.g. `POST /ingest/events`) receives raw events from any source. Each event carries `source`, `received_at`, `raw_text`, and optional structured fields.
- **AUTO-2** **Email:** bank notification emails are forwarded to the endpoint, through an inbound-email webhook or a mail-forwarding rule. The exact mechanism is decided during implementation.
- **AUTO-3** **SMS:** bank SMS messages are forwarded to the endpoint, e.g. via an iOS Shortcuts automation on incoming messages or an SMS-forwarder app.
- **AUTO-4** **Apple Wallet:** the iOS Shortcuts *Transaction* automation (runs when I pay with a Wallet card) calls the ingestion API with merchant, amount, and card. This is the planned approach for Wallet payments.
- **AUTO-5** **MCP server:** expose Presupollo's API as an MCP server, so an AI assistant (e.g. Claude) can create, query, and categorize transactions.
- **AUTO-6** Each source is authenticated with its own revocable API key or token, even while the app is single-user.

**Processing pipeline**
- **AUTO-7** Store every raw event as received before processing, for audit and reprocessing.
- **AUTO-8** **Extract** amount, currency, date/time, merchant/description, and card or account hint from the raw text.
- **AUTO-9** **Deduplicate first, before the decision step.** Several listeners (email, SMS, Wallet) may fire for the same purchase, and whichever arrives first creates the transaction. Every later event checks for an existing transaction that matches on amount + currency + payment method + a time window. If one exists, the event is linked to it (and can fill in missing details) instead of creating a duplicate. Run the check atomically so two events arriving at the same moment cannot both insert.
- **AUTO-10** **Decision step (only for new transactions):** use a **decision model**, not an LLM, to pick the category. Planned model: **Jev** by TypeSafe AI, a "System One" decision model that doesn't generate text. It answers typed questions about a given *state* and returns structured results with probabilities.
  - **State:** the extracted fields (merchant, description, amount, currency, channel, payment-method hint) plus a few recent confirmed examples for that merchant.
  - **Questions** (evaluated together in one request): a `choice` question to pick the category from my list of categories; a `choice` question for the period type (from the configured period types); optionally a `choice` for the subcategory and a yes/no question for *is this a reimbursement/income?*
  - **Output:** the chosen option for each question with its probability; the chosen category's probability is the **confidence score**.
- **AUTO-10a** **No training needed:** the model works from the instructions and options in each request, so there is no training pipeline. The category list is sent on every call, so new categories work immediately.
- **AUTO-10b** **Provider-agnostic:** wrap the decision step behind an interface (`decideCategory(state) → {category, periodType, confidence, alternatives}`), so the model can be swapped later without touching the pipeline. Cost and limits to verify at implementation time; at last check, TypeSafe AI priced input at about USD 0.042 per million tokens, with free output and USD 5 of free credits per month. Decisions take roughly 70–500 ms.
- **AUTO-11** **Confidence flag:** every automatic transaction is saved right away with `source = auto`. When the decision model's confidence is **at or above a threshold**, it is saved as `auto_confirmed`. Below the threshold, it is saved as `needs_review`, showing the top suggested categories and their confidence. The threshold is configurable; start with a default (e.g. 0.8) and tune it with real data.
- **AUTO-11a** **Review screen:** `needs_review` transactions appear on the **To review** screen (CAT-5) with the decision model's top options and their confidence. From there I can fix the category, description, or payment method, confirm it, or discard it. Transactions still awaiting review count in budgets but are visibly marked.
- **AUTO-12** **Learning from corrections:** every confirmation or correction on the review screen is stored as a merchant → category example and sent in the *state* of future decisions for that merchant, so repeated mistakes get fixed without any retraining.
- **AUTO-13** If the decision call fails or times out, still create the transaction as `needs_review` with the extracted fields in the **Uncategorized** category, so nothing is lost and it shows on the To review screen.

### 4.10 Deployment & access
Everything runs locally first (backend and database in Docker, frontend with its dev server). Deploying to the cloud is its own epic.
- **DEP-1** **Near-zero cost hosting.** Run on the cheapest option that fits a single user, ideally inside a free tier (AWS or GCP; choice made in the deployment epic).
- **DEP-2** **Persistent data.** The database survives restarts and redeploys.
- **DEP-3** **Backups.** Automated database backups at least daily, kept off the main host, with a restore that has been tested at least once.
- **DEP-4** **HTTPS only.** All traffic to the UI and API is encrypted.
- **DEP-5** **Single-user access protection.** A minimal login (e.g. a password or passkey, or a long-lived token) protects the UI and API once the app is reachable from the internet. This is not multi-user auth. Ingestion API keys (AUTO-6) are separate.
- **DEP-6** **Continuous deployment.** A merge to the main branch builds and deploys to pre-prod through GitHub Actions, then runs the smoke tests and the automated E2E tests (NFR-14) against it. Production is deployed only after those tests pass, with the same build that was tested, and the smoke tests run against production right after. Whether the production step is automatic or needs a manual approval is decided in the deployment epic.
- **DEP-7** **Pre-prod environment.** Besides production, a pre-prod environment runs the same backend build and static build with the same configuration shape, so a release is checked there before it reaches production. It has its own database with test data only, never a copy of my real data, is protected like production (DEP-4, DEP-5), and stays near-free (DEP-1), e.g. by scaling to zero when idle.

### 4.11 Import & export
**Import from my previous app.** My current budgeting app can export my transactions as CSV. I want to bring that history into Presupollo. Not a top priority, but needed. The CSV format and how it maps to Presupollo is **not defined yet** and must be defined before this feature starts (see open question 2).
- **IMP-1** Import transactions from a CSV file exported by my previous budgeting app.
- **IMP-2** **Format defined first.** Before building, document the CSV format and its mapping: columns, date and amount formats, how expenses, income and transfers are told apart, and how its categories, accounts and currencies map to Presupollo's.
- **IMP-3** **Preview before saving.** Show what will be imported and flag rows that can't be read. Nothing is saved until I confirm.
- **IMP-4** **Unknown categories and accounts.** When the file uses a category or account that doesn't exist in Presupollo, I can map it to an existing one or create it. Rows left unmapped go to **Uncategorized** (CAT-1c).
- **IMP-5** **No duplicates.** Importing the same file, or an overlapping one, again doesn't create duplicate transactions.

**Export.** I can get my data out of Presupollo as CSV, e.g. for backups or my own analysis in a spreadsheet.
- **EXP-1** Export transactions to a CSV file, using the same filters as the transaction list (TX-4): date range, category, category group, payment method, and currency. With no filters, everything is exported.
- **EXP-2** **Complete and exact.** Each row carries every field needed to understand the transaction on its own: date, type, amount and currency, settled COP value if any, category, category group, subcategory, period type, payment method (and destination for transfers), description, and ID. Amounts are exact, with no rounding (NFR-6). The column format is documented.

### 4.12 Languages
- **I18N-1** **Multi-language UI.** The app can be shown in more than one language: English and Spanish to start, with the design open to more. Every user-facing text (labels, messages, errors shown in the UI) comes from translations, never hard-coded in one language.
- **I18N-2** **English by default.** English is the default language and the fallback for any text missing in another language.
- **I18N-3** **Choose the language.** I can switch the language from the app, and my choice is remembered.

---

## 5. Non-functional requirements

- **NFR-1 Mobile-first.** The primary client is a phone. The plan is a PWA that installs on the phone and also works as a website on mobile and desktop browsers. Until that epic, the web UI should at least be usable on a phone screen.
- **NFR-2 Offline-first.** I can create and edit transactions with no connection. Changes queue locally and sync when the connection returns.
- **NFR-3 Multi-device sync.** Changes made on one device show up on the others. The backend is the source of truth for sync.
- **NFR-4 Sync-ready data from day one.** Use client-generated UUIDs, `created_at`/`updated_at` timestamps, soft deletes (`deleted_at`), and a per-record version, so the client can later pull "changes since X" and push queued changes without a data migration.
- **NFR-5 Conflict handling.** Start with last-write-wins per record, decided by the server timestamp/version. Log conflicts so they can be reviewed. Revisit this if it causes problems.
- **NFR-6 Money correctness.** Store amounts as integers in minor units, with an ISO 4217 currency code and that currency's ISO 4217 decimals. COP has two, even though prices are in whole pesos ([decision 022](../decisions/022-currency-decimals.md)). Never use floats for money.
- **NFR-7 Usable vertical slices.** Every epic ships its features end to end: backend, a documented API contract (OpenAPI), and a simple web UI, so each release can be tried and produce feedback. Until the app is deployed (E8), releases are tried with sample data instead of real data. Business rules such as statement cycles, budget math, and FX estimates live in the backend domain layer and are covered by unit tests.
- **NFR-8 Stack chosen deliberately.** Language, framework, and database are chosen in the foundations epic and recorded as decision records. Constraints: very low cost, low scale (SQLite is acceptable), TypeScript (Express; React or Angular) or Go for the backend, GitHub Actions for CI.
- **NFR-9 Single user, auth-ready.** No login while running locally; minimal protection once deployed (DEP-5). Every record can later be scoped to an owner, so adding multi-user auth does not require a data redesign.
- **NFR-10 Resilient external dependencies.** If the FX service is down, the app keeps working with cached rates.
- **NFR-11 Docker for the local backend, static frontend.** The backend and database run with `docker compose up` locally. How the backend is deployed is decided in the deployment epic and is not necessarily a Docker image; if the chosen solution doesn't need the Dockerfile, the Dockerfile is removed from the repo. The frontend is a client-side rendered static build: locally it runs with its dev server, and once deployed it is served as static files (no frontend container, no SSR).
- **NFR-12 Low running cost.** Prefer free tiers and simple components; no managed service that adds a fixed monthly cost unless clearly needed.
- **NFR-13 Unit tests in CI.** Every change is checked by automated unit tests on the backend (business rules, NFR-7, plus the logic of its HTTP and persistence layers) and on the frontend (TypeScript logic only, no component or DOM tests). Unit tests are granular and black-box: each tests one unit through its public interface, with its dependencies mocked and no I/O. **CI only integrates PRs** (lint, unit tests, builds) and never deploys. Deploying and the tests that run after a deployment belong to a separate pipeline (NFR-14).
- **NFR-14 Automated testing after deployment.** Every deployment is checked by automated tests, in this order:
  - **Smoke tests** on the backend and on the frontend, run right after every deployment, before any other test against it. They are quick and read-only, so they are safe to run against production, and a failure stops the pipeline.
  - **Integration tests** on the backend, through the deployed API against a real database.
  - **UI tests** on the frontend, against the deployed frontend with backend calls mocked.
  - **End-to-end tests** of the whole solution (UI → API → database), automated, never manual.
  - *Pending (E8):* which environment the integration and UI tests run against (they never run against pre-prod or prod), and how it is deployed.

---

## 6. Example scenarios

1. **Grocery run with a card.** I buy groceries for COP 120,000 with my credit card. The transaction is an expense in Groceries (group: Home), paid with the credit card. It counts toward the monthly Groceries budget and toward the card's current statement.
2. **Clothes from the yearly budget.** I buy a hoodie for COP 180,000. Clothing defaults to the yearly budget, so it counts against *Yearly · 2026 › Clothing*. The same month I buy socks for COP 25,000, switch that transaction to the monthly budget, and it counts against *Monthly › Clothing*. It does not count in the yearly Clothing line. Expanding *Monthly › Clothing* shows the split by subcategory (socks 25,000).
   - **Same category in both budgets.** Groceries has a monthly line (food and everyday items) and a yearly line (bulk buys, e.g. a big pack of laundry detergent pods). A regular grocery run of 50,000 is recorded on the monthly budget: it adds to *Monthly › Groceries* and adds nothing to *Yearly › Groceries*. The bulk detergent purchase is switched to the yearly budget and counts only there.
3. **USD subscription.** I'm charged USD 10.00 on my credit card. The card's amount to pay shows USD 10.00 ≈ COP 38,500 at today's TRM, and the estimate updates daily until I pay.
4. **Paying the card.** On the due date I pay the card from my savings account. The bank tells me it converted the USD part at 3,912. I enter that rate, and the USD 10.00 charge is settled at COP 39,120. If the bank had shown me only the COP 39,120, I could enter that instead and the app would work out the 3,912 rate. Either way, the charge now shows "USD 10.00 = COP 39,120 at 3,912 (paid)" instead of the estimate, and budgets use COP 39,120.
5. **Receipt breakdown.** A COP 50,000 grocery purchase is split into chicken 10,000, fruit 5,000, pasta 6,000, and the rest is unassigned. Reports show spending on fruit over the last 6 months.
6. **Friend pays me back.** My monthly Fun & Hangouts line is 500,000. I pay 200,000 for dinner with friends (expense). The next day a friend transfers me 50,000 for their share, and I record it as income in Fun & Hangouts on the monthly budget. The line now shows 150,000 spent and 350,000 remaining.
7. **Income on track.** My monthly budget expects 10,000,000 from Salary and 2,000,000 from Side business. On the 15th the salary arrives: Salary shows **reached**. The side business has paid 1,200,000 so far: 60%, with 800,000 still missing for the month.

---

## 7. Future considerations
- Authentication and authorization for multiple users.
- More period types, e.g. bi-monthly, quarterly, semi-annual, weekly. These need only new period-type records (BUD-0), not new code.
- Optional per-line rollover, if it ever becomes useful (not wanted for now, BUD-7).
- More currencies and FX sources.
- Optional per-card exchange markup (e.g. TRM + x%) to bring USD estimates closer to what the bank charges.
- Recurring transactions, such as subscriptions.
- Importing bank statements (CSV/PDF).

---

## 8. Decisions log

Product decisions already made. Technical decisions live as decision records in [docs/decisions/](../decisions/).

| # | Decision | Requirements |
|---|---|---|
| D2 | Expense, income, and transfer are separate types. Reimbursements reduce spending on their line; general income uses income categories with their own expected-income lines. | TX-3, BUD-2d–2h |
| D3 | Categories are the main budgeting unit. Groups can have an optional cap with an allocation check. | BUD-1c–1e |
| D4 | Budgets are set per category only. Subcategories are informational. | BUD-1a, BUD-2b1, CAT-4 |
| D5 | Monthly and yearly are separate budgets; an expense counts in exactly one. Period types are configurable data. | BUD-0, BUD-2 |
| D6 | No exchange markup for now; estimates use the plain TRM. | FX-8 |
| D7 | USD charges are converted on the payment date, not at statement closing. | FX-7 |
| D8 | No rollover in either direction. Under/overspend is recorded per period. | BUD-7–BUD-10 |
| D9 | Archiving exists only for payment methods. Categories and groups are deleted (with a warning). | CAT-1, CAT-3, PM-5 |
| D10 | Automatic transactions are saved right after the duplicate check; unsure ones go to the To review screen. | AUTO-9, AUTO-11, CAT-5 |
| D11 | Categorization uses a decision model (Jev), not an LLM, behind a swappable interface. | AUTO-10 |
| D12 | Bank notification channels: email, SMS, and Apple Wallet (via iOS Shortcuts). | AUTO-2–AUTO-4 |
| D13 | Single user only. Minimal access protection once deployed. | NFR-9, DEP-5 |
| D14 | Delivery in usable vertical slices (backend + UI per epic). | NFR-7 |
| D15 | Work items, priorities and progress are tracked in GitHub Issues and Projects, not in these docs. | — |
| D16 | Backend and database in Docker locally, deployment format open; frontend is a static build with no container; cloud deployment is its own epic. | NFR-11, DEP-* |
| D17 | Three environments: local, pre-prod and prod. Production only receives builds that passed the smoke and E2E tests on pre-prod, and is smoke-tested after every deploy. | NFR-14, DEP-6, DEP-7 |
| D18 | Foundations (E0) only sets up unit tests in CI. Deployments and post-deployment tests (smoke, integration, UI, E2E) start with the deployment epic. | NFR-13, NFR-14 |
| D19 | The UI is multi-language, English by default. | I18N-1–I18N-3 |

---

## 9. Open questions
1. **Richest notification channel.** Which of the three notifications carries the most complete details (amount, currency, card, merchant)? Check with real samples in the automatic capture epic; it decides which source wins when merging duplicates.
2. **Previous app's CSV format.** What exactly does the export contain (columns, formats, how transfers and income appear)? Needed before the import epic starts; it defines the mapping for IMP-2.
3. **Telling currencies apart.** Until USD arrives, COP amounts are shown with a plain `$` (e.g. `$186,400`), which USD also uses. How does each amount show its currency once both exist (e.g. `USD 10.00` next to `$186,400`, or a code on every amount)? Decide it before the USD epic starts; it affects every screen that shows an amount (TX-5, FX-1).
