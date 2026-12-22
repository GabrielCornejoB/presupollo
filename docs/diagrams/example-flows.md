# Example flows

Two examples that cover the patterns other endpoints repeat. The layers inside the API are in [request-flow.md](request-flow.md).

## Creating an expense
A simple write: the form is checked twice ([decisions/027](../decisions/027-form-validation-in-two-layers.md)), and the use case checks the records it names (TX-1, TX-2, PM-4).

```mermaid
sequenceDiagram
  actor Me
  participant UI as Expense form
  participant V as Request validator
  participant U as TransactionUseCase
  participant R as Repositories
  Me->>UI: Save
  alt the form is incomplete
    UI-->>Me: texts under each field, nothing is sent
  else
    UI->>V: POST /api/v1/transactions
    alt it doesn't match the contract
      V-->>UI: 400 VALIDATION_ERROR
    else
      V->>U: create(data)
      U->>R: find the category and the account
      alt one doesn't exist or was deleted
        U-->>UI: 422 REFERENCE_NOT_FOUND
      else
        U->>R: create(transaction)
        R-->>U: Transaction
        U-->>UI: 201 with the transaction
        UI->>UI: close the form and reload the list
      end
    end
    Note over UI: on an error, the form stays open and shows the API's texts
  end
```

## Deleting a category
A delete that changes other records: the impact is shown first, and everything happens in one database transaction (CAT-1a, CAT-1b). Deleting a group works the same way, moving its categories to *Ungrouped* (CAT-3a).

```mermaid
sequenceDiagram
  actor Me
  participant UI as Delete warning
  participant U as CategoryUseCase
  participant R as Repositories
  participant D as SQLite
  Me->>UI: Delete Transport
  UI->>U: GET /api/v1/categories/{id}/deletion-impact
  U->>R: countByCategory(id)
  R-->>U: 42
  U-->>UI: 200 { transactionCount: 42 }
  UI-->>Me: "42 expenses will become Uncategorized"
  Me->>UI: Confirm
  UI->>U: DELETE /api/v1/categories/{id}
  U->>R: deleteMovingTransactions(id, Uncategorized)
  rect rgba(128, 128, 128, 0.15)
    Note over R,D: one database transaction
    R->>D: move its transactions, with a new version and updated_at
    R->>D: set the category's deleted_at
  end
  U-->>UI: 204
  UI->>UI: reload categories and expenses
  Note over UI,U: both requests answer 404 NOT_FOUND if it is already gone,<br/>and 409 BUILT_IN_RECORD for Uncategorized
```

If either request fails, the warning says that nothing was deleted and offers to try again.
