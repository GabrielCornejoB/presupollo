# Domain model

This file has two parts:

- **[Decided model](#decided-model)** — **binding.** These tables were designed and approved in an epic's design story, and the backend builds exactly them. The schema code (`backend/src/out/drizzle/schema/`, migrations in `backend/migrations/`) is the column-level source of truth; a PR that changes the schema updates this diagram in the same PR, so the two always match.
- **[Target model](#target-model)** — **not binding.** The shape later epics are heading toward. Each epic designs its tables with it in mind, so they don't force a redesign later, and moves what it approves into the decided model.

Both follow the data conventions in [architecture.md](../architecture.md#data-conventions). Requirement IDs referenced here are in [vision-and-requirements.md](vision-and-requirements.md).

## Decided model

```mermaid
erDiagram
    category_group ||--o{ category : contains
    category ||--o{ transaction : classifies
    payment_method ||--o{ transaction : "used in"

    category_group {
        text id PK
        text name
        text name_key UK "internal"
        text color "name from a fixed set"
        boolean is_system "true for Ungrouped"
    }
    category {
        text id PK
        text group_id FK
        text name
        text name_key UK "internal"
        text icon "name from a fixed set"
        boolean is_system "true for Uncategorized"
    }
    payment_method {
        text id PK
        text name
        text name_key UK "internal"
    }
    transaction {
        text id PK
        text date "YYYY-MM-DD"
        integer amount_minor "above zero"
        text currency "ISO 4217"
        text category_id FK
        text payment_method_id FK
        text description "nullable"
    }
```

Every column is `not null` unless marked nullable. SQLite stores booleans as `0`/`1` integers. "Live" rows are those with `deleted_at is null`.

| Table | Constraints | Indexes |
|---|---|---|
| `category_group` | `is_system = 0 or deleted_at is null` | unique `name_key`, live rows |
| `category` | `group_id` → `category_group`<br>`is_system = 0 or deleted_at is null` | unique `name_key`, live rows<br>`group_id` |
| `payment_method` | | unique `name_key`, live rows |
| `transaction` | `category_id` → `category`<br>`payment_method_id` → `payment_method`<br>`typeof(amount_minor) = 'integer' and amount_minor > 0` | `(date, id)`, live rows<br>`(category_id, date, id)`, live rows |

### Rules
- **Sync fields (NFR-4).** Every table also has `created_at`, `updated_at`, `deleted_at` (soft delete) and `version`. IDs are client-generated UUID v7s.
- **Money (NFR-6).** Every `*_minor` field is an integer in minor units, paired with an ISO 4217 currency code. Each currency has its ISO 4217 decimals, so COP 120,000 is `12000000` ([decisions/022](../decisions/022-currency-decimals.md)). The `typeof` check is there because SQLite accepts `1.5` in an integer column.
- **Amounts (TX-2).** Transaction amounts are always above zero; the type of movement says which way the money goes. Which currencies are accepted is a domain rule, not a database check, so adding one needs no table change.
- **Dates and order (TX-4).** `date` is a calendar date with no time zone. Newest first is `date` descending, then `id` descending: UUID v7 ids start with their creation time.
- **Unique names (CAT-1, CAT-3).** Category, group and payment method names are unique among live records of their kind, ignoring case and extra spaces but not accents. Category names are unique across all groups, so moving a category or deleting a group never collides. `name_key` holds the compared form, set by the domain and never returned by the API ([decisions/023](../decisions/023-unique-names.md)).
- **Built-in records (CAT-1c, CAT-3a).** *Ungrouped* and *Uncategorized* are seeded with fixed ids and `is_system = true`, and *Uncategorized* belongs to *Ungrouped*. They can't be renamed or deleted, and *Uncategorized* can't be moved to another group. The domain enforces all of it, and the database also blocks deleting them. They are stored with their English names, and the UI translates them.
- **Colors and icons (CAT-6, CAT-7).** `category_group.color` and `category.icon` hold a name from a fixed set, never a color code or an image, so the UI decides how each one looks. The domain and the API check the names, not the database, so adding one needs no table rebuild. A category has no color of its own: it takes its group's. Two groups may share a color. *Ungrouped* is always `gray`, and *Uncategorized* has its own fixed icon.
- **Default account (PM-4).** Every transaction references one payment method. One account, *Main account*, is seeded with a fixed id. It is not a built-in record.
- **Deleting (CAT-1b, CAT-3a).** Deletes are soft, so foreign keys don't react to them. The domain moves a deleted category's transactions to *Uncategorized*, or a deleted group's categories to *Ungrouped*, in the same database transaction.

## Target model

Not decided. Tables from the decided model appear here only with their `id` and the fields later epics are expected to add; their decided fields are above.

```mermaid
erDiagram
    payment_method ||--o| credit_card_settings : "has (credit card only)"
    category ||--o{ subcategory : contains
    period_type ||--o{ budget : "instances of"
    budget ||--o{ budget_line : contains
    budget ||--o{ budget_group_cap : "caps (optional)"
    category_group ||--o{ budget_group_cap : "capped by"
    category ||--o{ budget_line : "planned in"
    period_type ||--o{ category : "default for"
    period_type ||--o{ transaction : "counts in"
    subcategory ||--o{ transaction : "classifies (optional)"
    payment_method ||--o{ transaction : "transfer destination"
    transaction ||--o{ line_item : "split into"
    subcategory ||--o{ line_item : classifies
    exchange_rate }o--o{ transaction : estimates

    payment_method {
        uuid id
        enum kind "cash | savings_account | credit_card"
        string institution "nullable"
        string default_currency
        bigint opening_balance_minor
        bool archived
    }
    credit_card_settings {
        uuid payment_method_id
        int closing_day
        int due_day
        bigint credit_limit_minor "nullable"
    }
    category_group {
        uuid id
    }
    category {
        uuid id
        uuid group_id "becomes nullable, for income categories"
        enum kind "spending | income"
        uuid default_period_type_id
    }
    subcategory {
        uuid id
        uuid category_id
        string name
    }
    transaction {
        uuid id
        enum type "expense | income | transfer"
        uuid category_id "becomes nullable, for transfers"
        bigint amount_cop_settled_minor "nullable"
        decimal settled_rate "nullable, exact; storage decided in E6"
        uuid subcategory_id "nullable"
        uuid period_type_id "expenses and reimbursements"
        uuid transfer_to_id "nullable"
        bool set_aside "credit card expenses only, visual"
    }
    line_item {
        uuid id
        uuid transaction_id
        uuid subcategory_id
        string description
        bigint amount_minor
    }
    period_type {
        uuid id
        string name "Monthly, Yearly, Quarterly..."
        enum unit "day | week | month | year"
        int length "e.g. 3 for quarterly"
        date anchor_date
        bool active
    }
    budget {
        uuid id
        uuid period_type_id
        date period_start
    }
    budget_group_cap {
        uuid id
        uuid budget_id
        uuid group_id
        bigint amount_cop_minor
    }
    budget_line {
        uuid id
        uuid budget_id
        uuid category_id
        enum line_kind "spending | income"
        bigint amount_cop_minor
    }
    exchange_rate {
        date date
        string base "USD"
        string quote "COP"
        decimal rate
        string source
    }
```

### Notes
- **Existing rows.** When `transaction.type` arrives, existing rows become `expense`. When `payment_method` gets its other fields, the seeded *Main account* becomes a COP savings account.
- **Loosening `not null`.** Making `category.group_id` or `transaction.category_id` nullable means rebuilding the table in SQLite. Rebuilding `category` fails while `transaction` references it, unless foreign keys are turned off before the migration's transaction starts, so the migrate step needs that first.
- **Income categories.** They have no group, so they have no color yet (CAT-6); the epic that adds them decides.
- **Exchange rates.** Rates have decimals, which the data conventions forbid in columns, so E6 decides how to store them exactly (e.g. a scaled integer).
- **Period types (BUD-0).** `period_type` rows are data. Monthly and yearly are seeded; new ones need no schema change.
- **Owner scoping (NFR-9).** Not modelled yet. Every table should be easy to scope by an owner later.
- **Automatic capture epic.** Adds an `ingestion_event` entity (source, raw text, received time, processing status, linked transaction) and, on `transaction`, the fields `source` (manual/auto), `status` (confirmed/auto_confirmed/needs_review), `suggested_categories`, `confidence`, and `decision_model` (model name/version used) so each decision can be traced. It also stores merchant → category examples from corrections (AUTO-12).
- **Deployment epic.** May add a minimal credentials/session table for single-user access (DEP-5) and API keys for ingestion sources (AUTO-6).
