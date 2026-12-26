# Target data model

The shape later epics are heading toward. **Not binding:** each epic designs its own tables with this in mind, then moves what it approves into the [data model](data-model.md). What is still open is in the [notes](#notes).

Tables that are already approved appear here only with their `id` and the fields later epics are expected to add.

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

## Notes
- **Existing rows.** When `transaction.type` arrives, existing rows become `expense`. When `payment_method` gets its other fields, the seeded *Main account* becomes a COP savings account.
- **Loosening `not null`.** Making `category.group_id` or `transaction.category_id` nullable means rebuilding the table in SQLite. Rebuilding `category` fails while `transaction` references it, unless foreign keys are turned off before the migration's transaction starts, so the migrate step needs that first.
- **Income categories.** They have no group, so they have no color yet (CAT-6); the epic that adds them decides.
- **Exchange rates.** Rates have decimals, which the data conventions forbid in columns, so E6 decides how to store them exactly (e.g. a scaled integer).
- **Period types (BUD-0).** `period_type` rows are data. Monthly and yearly are seeded; new ones need no schema change.
- **Owner scoping (NFR-9).** Not modelled yet. Every table should be easy to scope by an owner later.
- **Automatic capture epic.** Adds an `ingestion_event` entity (source, raw text, received time, processing status, linked transaction) and, on `transaction`, the fields `source` (manual/auto), `status` (confirmed/auto_confirmed/needs_review), `suggested_categories`, `confidence`, and `decision_model` (model name/version used) so each decision can be traced. It also stores merchant → category examples from corrections (AUTO-12).
- **Deployment epic.** May add a minimal credentials/session table for single-user access (DEP-5) and API keys for ingestion sources (AUTO-6).
