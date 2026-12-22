# Screen navigation

```mermaid
flowchart LR
  ROOT(["/"]) -->|redirects| LIST

  subgraph nav [Always reachable: bottom bar on the phone, sidebar on desktop]
    LIST["Expenses<br/>/expenses"]
    CATS["Categories<br/>/categories"]
    SET["Settings<br/>/settings"]
  end

  LIST -->|Add expense| NEW["New expense<br/>/expenses/new"]
  LIST -->|tap an expense| EDIT["Edit expense<br/>/expenses/$expenseId"]
  LIST -->|Filters| FILTERS(Filters)
  FILTERS --> FPICK(Groups and categories picker)
  NEW --> CPICK(Category picker)
  EDIT --> CPICK
  EDIT -->|Delete| DELEXP(Confirm deletion)

  CATS -->|New category or tap one| CATFORM(Category form)
  CATS -->|New group or its pencil| GROUPFORM(Group form)
  CATFORM --> ICONS(Icon picker)
  CATFORM -->|Delete| WARN(Delete warning with its impact)
  GROUPFORM -->|Delete| WARN

  SET --> LANG(English / Español)
```

- **Square boxes are routes**, with their own URL. **Rounded boxes are not**: they are sheets, dialogs or controls on top of the screen that opened them.
- **The expense form has a route** because it fills the phone's screen. On desktop the same route shows it as a dialog over the list. Opening `/expenses/$expenseId` directly reads that expense from the API.
- **Closing, saving or deleting** goes back to the screen underneath.
- Built-in records can't be opened (CAT-1c, CAT-3a).
- `/health` still exists for checking the API, but nothing links to it.
