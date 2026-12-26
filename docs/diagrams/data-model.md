# Data model

The approved tables. **Binding:** they were designed and approved in an epic's design story, and the backend builds exactly these. They follow the [data conventions](../data-conventions.md), and what comes later is in the [target data model](target-data-model.md).

A table can be approved here before the story that creates it is merged. From then on, the schema code (`backend/src/out/drizzle/schema/`) is the column-level source of truth, and a PR that changes it updates this page.

## Tables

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

- Every column is `not null` unless marked nullable.
- Every table also has the [sync fields](../data-conventions.md#conventions): `created_at`, `updated_at`, `deleted_at` and `version`.
- `app_info`, a single seeded row that the health check reads, is left out because it holds no user data.

## Constraints and indexes
SQLite stores booleans as `0`/`1` integers. "Live" rows are those with `deleted_at is null`.

| Table | Constraints | Indexes |
|---|---|---|
| `category_group` | `is_system = 0 or deleted_at is null` | unique `name_key`, live rows |
| `category` | `group_id` → `category_group`<br>`is_system = 0 or deleted_at is null` | unique `name_key`, live rows<br>`group_id` |
| `payment_method` | | unique `name_key`, live rows |
| `transaction` | `category_id` → `category`<br>`payment_method_id` → `payment_method`<br>`typeof(amount_minor) = 'integer' and amount_minor > 0` | `(date, id)`, live rows<br>`(category_id, date, id)`, live rows |

## Rules
- **Sync fields (NFR-4).** Every table also has `created_at`, `updated_at`, `deleted_at` (soft delete) and `version`. IDs are UUID v7s that the client can generate.
- **Money (NFR-6).** Every `*_minor` field is an integer in minor units, paired with an ISO 4217 currency code. Each currency has its ISO 4217 decimals, so COP 120,000 is `12000000` ([decisions/022](../decisions/022-currency-decimals.md)). The `typeof` check is there because SQLite accepts `1.5` in an integer column.
- **Amounts (TX-2).** Transaction amounts are always above zero; the type of movement says which way the money goes. Which currencies are accepted is a domain rule, not a database check, so adding one needs no table change.
- **Dates and order (TX-4).** `date` is a calendar date with no time zone. Newest first is `date` descending, then `id` descending: UUID v7 ids start with their creation time.
- **Unique names (CAT-1, CAT-3).** Category, group and payment method names are unique among live records of their kind, ignoring case and extra spaces but not accents. Category names are unique across all groups, so moving a category or deleting a group never collides. `name_key` holds the compared form, set by the domain and never returned by the API ([decisions/023](../decisions/023-unique-names.md)).
- **Built-in records (CAT-1c, CAT-3a).** *Ungrouped* and *Uncategorized* are seeded with fixed ids and `is_system = true`, and *Uncategorized* belongs to *Ungrouped*. They can't be renamed or deleted, and *Uncategorized* can't be moved to another group. The domain enforces all of it, and the database also blocks deleting them. They are stored with their English names, and the UI translates them.
- **Colors and icons (CAT-6, CAT-7).** `category_group.color` and `category.icon` hold a name from a fixed set, never a color code or an image, so the UI decides how each one looks. The domain and the API check the names, not the database, so adding one needs no table rebuild. A category has no color of its own: it takes its group's. Two groups may share a color. *Ungrouped* is always `gray`, and *Uncategorized* has its own fixed icon.
- **Default account (PM-4).** Every transaction references one payment method. One account, *Main account*, is seeded with a fixed id. It is not a built-in record.
- **Deleting (CAT-1b, CAT-3a).** Deletes are soft, so foreign keys don't react to them. The domain moves a deleted category's transactions to *Uncategorized*, or a deleted group's categories to *Ungrouped*, in the same database transaction.
