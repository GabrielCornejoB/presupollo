# Target domain model

> **Target conceptual model, not binding.** This is the shape the whole product is heading toward. The concrete schema lives in the code (migrations / schema files) and follows the data conventions in [architecture.md](../architecture.md). Each epic designs its tables with this target in mind so later epics don't force a redesign. When the real schema diverges from this picture, update this file.

Requirement IDs referenced here are in [vision-and-requirements.md](vision-and-requirements.md).

```mermaid
erDiagram
    PAYMENT_METHOD ||--o| CREDIT_CARD_SETTINGS : "has (credit card only)"
    PAYMENT_METHOD ||--o{ TRANSACTION : "used in"
    CATEGORY_GROUP ||--o{ CATEGORY : contains
    CATEGORY ||--o{ SUBCATEGORY : contains
    CATEGORY ||--o{ TRANSACTION : classifies
    PERIOD_TYPE ||--o{ BUDGET : "instances of"
    BUDGET ||--o{ BUDGET_LINE : contains
    BUDGET ||--o{ BUDGET_GROUP_CAP : "caps (optional)"
    CATEGORY_GROUP ||--o{ BUDGET_GROUP_CAP : "capped by"
    CATEGORY ||--o{ BUDGET_LINE : "planned in"
    SUBCATEGORY ||--o{ TRANSACTION : "classifies (optional)"
    TRANSACTION ||--o{ LINE_ITEM : "split into"
    SUBCATEGORY ||--o{ LINE_ITEM : classifies
    EXCHANGE_RATE }o--o{ TRANSACTION : "estimates"

    PAYMENT_METHOD {
        uuid id
        string name
        string name_key "unique, compared ignoring case"
        enum kind "cash | savings_account | credit_card"
        string institution
        string default_currency
        bigint opening_balance_minor
        bool archived
    }
    CREDIT_CARD_SETTINGS {
        uuid payment_method_id
        int closing_day
        int due_day
        bigint credit_limit_minor
    }
    CATEGORY_GROUP {
        uuid id
        string name
        string name_key "unique, compared ignoring case"
        string color "name from a fixed set, e.g. sky"
        bool is_system "true for Ungrouped"
    }
    CATEGORY {
        uuid id
        uuid group_id "nullable for income categories"
        string name
        string name_key "unique across all groups"
        enum kind "spending | income"
        string icon "name from a fixed set"
        uuid default_period_type_id
        bool is_system "true for Uncategorized"
    }
    SUBCATEGORY {
        uuid id
        uuid category_id
        string name
    }
    TRANSACTION {
        uuid id
        enum type "expense | income | transfer"
        date date
        bigint amount_minor "above zero"
        string currency
        bigint amount_cop_settled_minor "nullable"
        decimal settled_rate "nullable"
        uuid category_id "nullable for transfers"
        uuid subcategory_id "nullable"
        uuid period_type_id "expenses and reimbursements"
        uuid payment_method_id
        uuid transfer_to_id "nullable"
        bool set_aside "credit card expenses only, visual"
        string description "nullable"
    }
    LINE_ITEM {
        uuid id
        uuid transaction_id
        uuid subcategory_id
        string description
        bigint amount_minor
    }
    PERIOD_TYPE {
        uuid id
        string name "Monthly, Yearly, Quarterly..."
        enum unit "day | week | month | year"
        int length "e.g. 3 for quarterly"
        date anchor_date
        bool active
    }
    BUDGET {
        uuid id
        uuid period_type_id
        date period_start
    }
    BUDGET_GROUP_CAP {
        uuid id
        uuid budget_id
        uuid group_id
        bigint amount_cop_minor
    }
    BUDGET_LINE {
        uuid id
        uuid budget_id
        uuid category_id
        enum line_kind "spending | income"
        bigint amount_cop_minor
    }
    EXCHANGE_RATE {
        date date
        string base "USD"
        string quote "COP"
        decimal rate
        string source
    }
```

## Notes

- **Sync fields (NFR-4).** Every synced entity also carries `created_at`, `updated_at`, `deleted_at` (soft delete), and a `version` field. IDs are client-generated UUIDs. This applies from the first schema, even before offline sync exists.
- **Money (NFR-6).** All `*_minor` fields are integers in minor units, always paired with an ISO 4217 currency code. Each currency has its ISO 4217 decimals, so COP 120,000 is `12000000` ([decisions/022](../decisions/022-currency-decimals.md)). Transaction amounts are always above zero; the type says which way the money moves.
- **Built-in records.** `CATEGORY.is_system` marks *Uncategorized* (CAT-1c); `CATEGORY_GROUP.is_system` marks *Ungrouped* (CAT-3a). Both are seeded and can't be renamed or deleted. *Uncategorized* belongs to *Ungrouped* and can't be moved to another group.
- **Colors and icons (CAT-6, CAT-7).** `CATEGORY_GROUP.color` and `CATEGORY.icon` are never empty and hold a name from a fixed set, not a color code or an image, so the UI decides how each one looks. A category has no color of its own: it takes its group's. Income categories have no group, so E2 decides their color.
- **Unique names (CAT-1, CAT-3).** Category, group and payment method names are unique among live records of their kind, ignoring case and extra spaces but not accents. Category names are unique across all groups, so moving a category or deleting a group never collides. `name_key` holds the compared form ([decisions/023](../decisions/023-unique-names.md)).
- **Period types (BUD-0).** `PERIOD_TYPE` rows are data. Monthly and yearly are seeded; new ones need no schema change.
- **Owner scoping (NFR-9).** Not modelled yet. Every table should be easy to scope by an owner later.
- **Automatic capture epic.** Adds an `INGESTION_EVENT` entity (source, raw text, received time, processing status, linked transaction) and, on `TRANSACTION`, the fields `source` (manual/auto), `status` (confirmed/auto_confirmed/needs_review), `suggested_categories`, `confidence`, and `decision_model` (model name/version used) so each decision can be traced. It also stores merchant → category examples from corrections (AUTO-12).
- **Deployment epic.** May add a minimal credentials/session table for single-user access (DEP-5) and API keys for ingestion sources (AUTO-6).
