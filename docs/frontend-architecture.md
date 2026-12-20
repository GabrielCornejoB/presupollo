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
├── api/                 typed API client, schema.d.ts generated from the contract, API errors
├── components/          shared presentational components; ui/ holds shadcn's
├── lib/                 shared helpers, such as formatters
└── config/              environment variables
```

`accounts` only illustrates the naming. A shared folder for something new (translations, say) is added next to these when first needed.

## Imports

| Folder | May import |
|---|---|
| `app/` | `features/` and shared folders |
| `features/<name>/` | Its own files and shared folders |
| Shared folders (`api/`, `components/`, `lib/`, `config/`) | Shared folders |

- Features never import each other. What two features need moves to a shared folder.
- Inside a feature, imports are relative. Everything else uses Node subpath imports (`#app/*`, `#api/*`, `#features/*`, `#components/*`, `#lib/*`, `#config/*`, `#hooks/*`) from `package.json`, with the file extension, as in the backend.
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

## Server data

Server data is fetched and cached with TanStack Query ([decisions/018](decisions/018-frontend-server-data.md)).

- **`api/`** holds the one typed client (`openapi-fetch`, generated types in `schema.d.ts`, never edited by hand: `npm run generate:api`) and `unwrap`, which returns a response's data or throws `ApiProblem` (a Problem Details answer) or `ApiUnreachable` (no answer, or one without Problem Details).
- **`.api.ts`** functions call the client through `unwrap`. They know nothing about TanStack Query and are unit-tested with the client mocked.
- **Hooks** call `useQuery` or `useMutation` with those functions and own the query keys.
- **Errors on screen:** a problem's `title` and `detail` are shown as they come; the UI holds no texts for API errors ([decisions/010](decisions/010-error-message-language.md)), only for when the API can't be reached.

## Naming

- Files are kebab-case. `.tsx` files have no suffix; `.ts` files state their role (`.model`, `.logic`, `.api`) or start with `use-`.
- The bare name belongs to the model (`Account`). A component's name says what it is (`AccountCard`, `AccountForm`, `AccountListScreen`).
- Components added by shadcn keep the names it gives them.
