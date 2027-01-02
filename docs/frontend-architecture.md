# Frontend architecture

How `frontend/` is organized. The rest of the system is in [architecture.md](architecture.md); why it is organized this way is in [decisions/014-frontend-architecture.md](decisions/014-frontend-architecture.md) and [decisions/021-frontend-files-when-needed.md](decisions/021-frontend-files-when-needed.md).

The code is grouped **by feature**. A feature starts as a screen and a hook, and gets more files only when it needs them.

## Folders

```
frontend/src/
├── app/                 entry point, router, providers, layout
├── features/
│   └── accounts/
│       ├── account-list-screen.tsx   screen
│       ├── hooks/
│       │   └── use-accounts.ts       hook
│       └── components/
│           └── account-card.tsx      component, when needed
├── api/                 typed API client, schema.d.ts generated from the contract, unwrap, expectNoContent, fieldErrors
├── components/          shared components; ui/ holds shadcn's
├── i18n/                translation setup, one translation file per language
├── hooks/               hooks that several features use
├── lib/                 shared helpers, such as formatters
└── mocks/               API mocks for development
```

This is the structure, not a list of every folder. `accounts` only illustrates the naming; the real screens, components and hooks are drawn in [diagrams/class-diagram-frontend.md](diagrams/class-diagram-frontend.md). A shared folder for something new is added next to these when first needed.

Unit tests live in `frontend/test/`, which mirrors `src/`: the tests of `src/lib/changed-fields.ts` are in `test/lib/changed-fields.test.ts`. A folder exists there only once it has a test. Tests import the code through the subpath imports below.

## Imports

| Folder | May import |
|---|---|
| `app/` | `features/` and shared folders |
| `features/<name>/` | Its own files and shared folders |
| Shared folders (`api/`, `components/`, `hooks/`, `i18n/`, `lib/`) | Shared folders |

- `mocks/` may import shared folders, and only `app/main.tsx` imports it.
- Features never import each other. What two features need moves to a shared folder.
- Inside a feature, imports are relative. Everything else uses Node subpath imports (`#app/*`, `#api/*`, `#features/*`, `#components/*`, `#lib/*`, `#hooks/*`, `#i18n/*`, `#mocks/*`) from `package.json`, with the file extension, as in the backend.
- A lint rule enforces both. It expects a feature to be at most one folder deep.

## When to add a file

| File | Add it when |
|---|---|
| `…-screen.tsx` | Always, one per route, except for creating and editing (below). It calls hooks and renders |
| `hooks/use-….ts` | The feature reads or changes server data, or holds state worth separating |
| `components/….tsx` | A part of the screen is used more than once, or the screen is hard to read with it inline. It only renders its props and reports events |
| `…-section.tsx` | A large part of a screen calls its own hooks |

- **Creating and editing** a record share one screen when they show nearly the same form, and the screen adds what each one needs. For example, editing an expense only changes the title, fills in the values and adds *Delete*. If the two look very different, each gets its own screen.
- Types come from the generated `schema.d.ts`; declare one next to its use, not in a file of its own.
- Hooks stay thin, since tests don't render ([008](decisions/008-testing-tools.md)).
- Business rules belong to the backend (NFR-7). Forms only repeat simple checks, such as a required field, to explain a mistake before sending ([decisions/027](decisions/027-form-validation-in-two-layers.md)).

## Server data

Server data is fetched and cached with TanStack Query ([decisions/018](decisions/018-frontend-server-data.md)).

- **`api/`** holds the one typed client (`openapi-fetch`, generated types in `schema.d.ts`, never edited by hand: `npm run generate:api`) and `unwrap`, which returns a response's data or throws: `ApiProblem` for a Problem Details answer, another error otherwise. `expectNoContent` does the same for the answers with no content, such as the deletes.
- **Hooks** call `useQuery` or `useMutation` with the client through `unwrap` or `expectNoContent`, and own the query keys.
- **Errors on screen:** a problem's `title` and `detail` are shown as they come; the UI holds no texts for API errors ([decisions/010](decisions/010-error-message-language.md)), only for when the API can't be reached, which are [translations](#translations). In a form, `fieldErrors` gives the error of each field, shown under it.

## Mocks

`npm run dev:mocks` runs the UI without the backend: MSW intercepts the requests, so hooks and the client run unchanged ([decisions/028](decisions/028-contract-first-parallel-tracks.md), [decisions/033](decisions/033-switching-the-mocks-on.md)). A screen's endpoints get their handlers in `src/mocks/`, typed with the generated types, in the story that builds the screen. How to use them is in the [frontend README](../frontend/README.md#mocks).

## Translations

UI texts are translated with react-i18next (I18N-1, [decisions/002](decisions/002-frontend-framework.md)). They live in `i18n/`, one file per language: `en.json` and `es.json`.

- Components get texts with `t('…')` from `useTranslation`; no user-facing text is written in them.
- Keys are type-checked against `en.json`, and `es.json` must have all of them. A new text is added to both files.
- English is the default and the fallback; the browser's language is not used (I18N-2). The language chosen in the app is kept in `localStorage` (I18N-3).
- The API client sends the language in `Accept-Language`, and server data is fetched again when it changes, so texts from the API follow it.

## Naming

- Files are kebab-case. `.tsx` files have no suffix; `.ts` files start with `use-` or are named for what they hold (`api-result.ts`).
- A component's name says what it is (`AccountCard`, `AccountForm`, `AccountListScreen`).
- Components added by shadcn keep the names it gives them.
