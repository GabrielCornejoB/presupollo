# Frontend architecture

How `frontend/` is organized. The rest of the system is in [architecture.md](architecture.md); why it is organized this way is in [decisions/014-frontend-architecture.md](decisions/014-frontend-architecture.md).

The code is grouped **by feature**. Screens orchestrate, presentational components only present, and everything that decides something lives in plain TypeScript.

## Folders

```
frontend/src/
├── app/                 entry point, router, providers, layout
├── features/
│   └── accounts/
│       ├── account-list-screen.tsx   orchestrator
│       ├── use-accounts.ts           hook
│       ├── account.model.ts          types
│       ├── account.logic.ts          pure functions
│       ├── account.api.ts            API calls
│       └── components/
│           └── account-card.tsx      presentational
├── components/          shared presentational components; ui/ holds shadcn's
├── lib/                 shared helpers, such as formatters
└── config/              environment variables
```

`accounts` only illustrates the naming. A shared folder for something new (the API client, translations) is added next to these when first needed.

## Imports

| Folder | May import |
|---|---|
| `app/` | `features/` and shared folders |
| `features/<name>/` | Its own files and shared folders |
| Shared folders (`components/`, `lib/`, `config/`) | Shared folders |

- Features never import each other. What two features need moves to a shared folder.
- Inside a feature, imports are relative. Everything else uses Node subpath imports (`#app/*`, `#features/*`, `#components/*`, `#lib/*`, `#config/*`, `#hooks/*`) from `package.json`, with the file extension, as in the backend.
- A lint rule enforces both. It expects a feature to be at most one folder deep.

## Components

| Kind | Does | Does not |
|---|---|---|
| Orchestrator (`…-screen.tsx` for a route, `…-section.tsx` for a large part of one) | Call hooks, choose what to render, pass data and callbacks down | Hold business or formatting logic of its own |
| Presentational (in `components/`) | Render its props, report events through callbacks, keep visual state (such as whether a menu is open), translate and format text | Fetch or change data, use the router, call hooks that do either |

This is a convention for reviews: no lint rule separates the two kinds.

## Where logic goes

- **`.logic.ts`:** pure functions for decisions, validation and transformations. This is what unit tests cover.
- **Hooks (`use-….ts`):** state and server data, connecting `.api.ts` and `.logic.ts` to React. Kept thin, since tests don't render ([008](decisions/008-testing-tools.md)).
- **`.api.ts`:** the only place in a feature that calls the API.
- Business rules belong to the backend (NFR-7).

## Naming

- Files are kebab-case. `.tsx` files have no suffix; `.ts` files state their role (`.model`, `.logic`, `.api`) or start with `use-`.
- The bare name belongs to the model (`Account`). A component's name says what it is (`AccountCard`, `AccountForm`, `AccountListScreen`).
- Components added by shadcn keep the names it gives them.
