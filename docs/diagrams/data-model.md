# Data model

The approved tables. **Binding:** the backend builds exactly these. Their constraints, indexes and rules are in [domain-model.md](../product/domain-model.md#decided-model).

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
