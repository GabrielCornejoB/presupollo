# Domain class diagram

The classes in `backend/src/domain/`. What each kind of class does is in [backend-architecture.md](../backend-architecture.md#class-responsibilities).

## Models
Data only, so they are interfaces. Dates are `YYYY-MM-DD` strings.

```mermaid
classDiagram
    direction LR
    class CategoryGroup {
        <<interface>>
        id: string
        name: string
        color: GroupColor
        isSystem: boolean
    }
    class Category {
        <<interface>>
        id: string
        groupId: string
        name: string
        icon: CategoryIcon
        isSystem: boolean
    }
    class PaymentMethod {
        <<interface>>
        id: string
        name: string
    }
    class Transaction {
        <<interface>>
        id: string
        date: string
        amount: Money
        categoryId: string
        paymentMethodId: string
        description: string | null
    }
    class Money {
        <<interface>>
        amountMinor: number
        currency: Currency
    }
    CategoryGroup "1" <-- "0..*" Category : groupId
    Category "1" <-- "0..*" Transaction : categoryId
    PaymentMethod "1" <-- "0..*" Transaction : paymentMethodId
    Transaction *-- "1" Money : amount
```

- Each model except `Money` also has `createdAt`, `updatedAt` and `version`, which the API returns (NFR-4).
- `name_key` is not in the models: a shared domain function computes it from `name` whenever a name is saved ([decisions/023](../decisions/023-unique-names.md)).
- `GroupColor`, `CategoryIcon` and `Currency` are unions of the accepted names (CAT-6, CAT-7, TX-2).

## Use cases and ports
Use cases hold the rules and depend only on ports. The repository adapters in `out/drizzle/` implement the ports.

```mermaid
classDiagram
    direction LR
    class CategoryGroupUseCase {
        list()
        create(data)
        update(id, changes)
        getDeletionImpact(id)
        delete(id)
    }
    class CategoryUseCase {
        list()
        create(data)
        update(id, changes)
        getDeletionImpact(id)
        delete(id)
    }
    class PaymentMethodUseCase {
        list()
    }
    class TransactionUseCase {
        list(filters, page)
        getById(id)
        create(data)
        update(id, changes)
        delete(id)
    }
    class CategoryGroupRepository {
        <<interface>>
        deleteMovingCategories(id, targetGroupId)
    }
    class CategoryRepository {
        <<interface>>
        countByGroup(groupId)
        deleteMovingTransactions(id, targetCategoryId)
    }
    class PaymentMethodRepository {
        <<interface>>
    }
    class TransactionRepository {
        <<interface>>
        countByCategory(categoryId)
    }
    CategoryGroupUseCase --> CategoryGroupRepository
    CategoryGroupUseCase --> CategoryRepository : counts what would move
    CategoryUseCase --> CategoryRepository
    CategoryUseCase --> CategoryGroupRepository : checks the group exists
    CategoryUseCase --> TransactionRepository : counts what would move
    PaymentMethodUseCase --> PaymentMethodRepository
    TransactionUseCase --> TransactionRepository
    TransactionUseCase --> CategoryRepository : checks the category exists
    TransactionUseCase --> PaymentMethodRepository : checks the account exists
```

- The usual reads and writes of each port (`findById`, `create`…) are left out. The methods shown are the ones a business rule needs.
- Deleting a category or group and moving what it holds is **one** port method, because it must happen in one database transaction, and transactions belong to the repository adapters (CAT-1b, CAT-3a).
- `HealthUseCase` and its two ports are left out: they check the system, not the business.
