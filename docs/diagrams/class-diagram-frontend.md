# Frontend class diagram

The frontend has functions instead of classes, so this shows its components, hooks and modules, grouped by their folder in `frontend/src/`. When each kind of file is added is in [frontend-architecture.md](../frontend-architecture.md#when-to-add-a-file).

## Parts
Arrows point at what each part uses.

```mermaid
flowchart LR
  subgraph app [app]
    MAIN[main] --> ROUTER[router]
    ROUTER --> LAYOUT[AppLayout<br/>bottom bar or sidebar]
  end

  subgraph expenses [features/expenses]
    LIST[ExpenseListScreen<br/>/expenses]
    FORM[ExpenseFormScreen<br/>/expenses/new<br/>/expenses/$expenseId]
    subgraph expensesC [components]
      ROW[ExpenseRow]
      FILTERS[ExpenseFilters]
      AMOUNT[AmountField]
      DATE[DateField]
      PICKER[CategoryPicker]
      MORE[LoadMore]
      LOADINGEXP[LoadingExpenses]
    end
    subgraph expensesH [hooks]
      UFILTERS([useExpenseFilters])
      UEXPENSES([useExpenses])
      UEXPENSE([useExpense])
      UEXPMUT([useExpenseMutations])
      UPAY([usePaymentMethods])
    end
  end

  subgraph categories [features/categories]
    CATS[CategoriesScreen<br/>/categories]
    subgraph categoriesC [components]
      CATFORM[CategoryFormSection]
      GROUPFORM[GroupFormSection]
      DELETE[DeleteSection]
      GROUPCARD[GroupCard]
      ICONS[IconPicker]
      COLORS[ColorPicker]
      LOADING[LoadingCategories]
    end
    subgraph categoriesH [hooks]
      USAVECAT([useSaveCategory])
      USAVEGROUP([useSaveGroup])
      UDELCAT([useDeleteCategory])
      UDELGROUP([useDeleteGroup])
      UIMPACT([useDeletionImpact])
    end
  end

  subgraph other [features/settings and features/health]
    SETTINGS[SettingsScreen<br/>/settings]
    LANG[LanguageSwitch]
    HEALTH[HealthScreen<br/>/health]
    UHEALTH([useHealth])
  end

  subgraph shared [Shared folders]
    subgraph hooks [hooks]
      UCATS([useCategories])
      UGROUPS([useCategoryGroups])
      UERROR([useErrorText])
    end
    subgraph components [components]
      ICON[CategoryIcon]
      SCREEN[Screen]
      ERROR[ErrorState]
      FORMDIALOG[FormDialog<br/>sheet or dialog]
      FORMFIELD[FormField]
      CONFIRM[ConfirmDeleteDialog]
      DOT[GroupDot]
    end
    subgraph api [api]
      UNWRAP[unwrap<br/>expectNoContent] --> CLIENT[apiClient]
      CLIENT --> LANGMW[languageMiddleware]
    end
  end

  LAYOUT --> LIST & FORM & CATS & SETTINGS
  ROUTER --> HEALTH

  LIST --> ROW & FILTERS & MORE & LOADINGEXP & UFILTERS & UEXPENSES
  FORM --> AMOUNT & PICKER & DATE & UEXPENSE & UEXPMUT & UPAY
  FORM --> FORMDIALOG & FORMFIELD & CONFIRM & ERROR
  LIST & FORM --> UCATS & UGROUPS
  LIST --> ERROR
  ROW & FILTERS & PICKER --> ICON

  CATS --> CATFORM & GROUPFORM & DELETE & ERROR
  CATS --> UCATS & UGROUPS
  CATS --> GROUPCARD & LOADING
  GROUPCARD --> ICON & DOT
  CATFORM --> ICONS & USAVECAT & DOT
  GROUPFORM --> COLORS & USAVEGROUP
  CATFORM & GROUPFORM --> FORMDIALOG & FORMFIELD
  ICONS --> ICON
  ERROR & FORMDIALOG & CONFIRM --> UERROR
  DELETE --> UIMPACT & UDELCAT & UDELGROUP

  SETTINGS --> LANG
  HEALTH --> UHEALTH & UERROR
  LIST & CATS & SETTINGS --> SCREEN

  expensesH --> UNWRAP
  categoriesH --> UNWRAP
  hooks --> UNWRAP
  UHEALTH --> UNWRAP
```

- **Square boxes** are components or modules, and **rounded boxes** are hooks. Screens show their route; `/` redirects to `/expenses`.
- **Inside a feature**, hooks go in `hooks/`, sections are files next to the screen, and the other components go in `components/`. The boxes just group them.
- **A section** is a component that calls its own hooks. The other components only get props and report events.
- **`useCategories` and `useCategoryGroups` are shared** because expenses only carry IDs, so both features need them, and features never import each other.
- **Not drawn:** the shadcn components in `components/ui/`, the texts in `i18n/`, the helpers in `lib/` that format amounts and dates, give each color name its style and suggest a color, and the API mocks in `mocks/`.

## Hooks
There is no services layer: hooks call the typed `apiClient` through `unwrap`, which returns the data or throws, or `expectNoContent` when the answer has no body.

| Hook | Does | Endpoints |
|---|---|---|
| `useExpenses(filters)` | Lists expenses, loading more pages | `GET /transactions` |
| `useExpense(id)` | Reads one, for the edit form | `GET /transactions/{id}` |
| `useExpenseMutations()` | Creates, edits and deletes | `POST /transactions`, `PATCH` and `DELETE /transactions/{id}` |
| `useExpenseFilters()` | Holds the active filters, starting on the current month | None, it only holds state |
| `usePaymentMethods()` | Gives the form the only account, to send it | `GET /payment-methods` |
| `useCategories()` | Lists categories, with the built-in name translated | `GET /categories` |
| `useCategoryGroups()` | Lists groups, with the built-in name translated | `GET /category-groups` |
| `useSaveCategory(category)` | Edits the category, or creates one if there is none | `POST /categories`, `PATCH /categories/{id}` |
| `useSaveGroup(group)` | Edits the group, or creates one if there is none | `POST /category-groups`, `PATCH /category-groups/{id}` |
| `useDeleteCategory()` | Deletes a category | `DELETE /categories/{id}` |
| `useDeleteGroup()` | Deletes a group | `DELETE /category-groups/{id}` |
| `useDeletionImpact(record)` | Counts what a deletion would move | `GET /categories/{id}/deletion-impact`, `GET /category-groups/{id}/deletion-impact` |
| `useErrorText()` | Gives an error's title and detail: the API's, or the UI's own if it can't be reached | None |
| `useHealth()` | Checks the API | `GET /health` |
