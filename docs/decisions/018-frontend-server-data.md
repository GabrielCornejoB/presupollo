# 018 — Server data in the frontend

- **Status:** decided; the `.api.ts` files and `ApiUnreachable` are superseded by [021](021-frontend-files-when-needed.md)
- **Date:** 2026-12-20
- **Issue:** #12
- **Related requirements:** NFR-1, NFR-4, NFR-13

## Context
The first screen that reads the API (the health page) needs a way to fetch server data and keep its loading, error and success states. [014](014-frontend-architecture.md) left this choice to the first screen that needs it. Every later screen will follow it, and it should not block offline sync (E9).

The API is called through the typed `openapi-fetch` client ([006](006-api-style.md)). Tests don't render ([008](008-testing-tools.md)), so the choice should keep logic outside components.

## Options
1. **TanStack Query** — a cache of server data keyed by query, with loading and error states, retries, refetching on focus or reconnect, and invalidation after a change. Works with any fetch function, so it wraps the typed client as is. Its cache can be persisted later for offline use (E9). One more, small, dependency.
2. **TanStack Router loaders** — the router fetches a route's data before showing it, already a dependency. Data is tied to routes: no shared cache between screens, invalidation after a change is coarse (`router.invalidate()`), and data used outside a route (a dialog, a section) needs another solution anyway.
3. **Plain hooks** (`useEffect` + `useState`) — no dependency, but every screen rebuilds loading, error, retry and caching by hand.

## Decision
Option 1: **TanStack Query**, described in [frontend-architecture.md](../frontend-architecture.md#server-data).

- `.api.ts` files are plain functions that call the typed client and throw on errors: an `ApiProblem` for a Problem Details response, an `ApiUnreachable` error otherwise. They know nothing about TanStack Query.
- Hooks (`use-….ts`) call `useQuery` and `useMutation` with those functions. They hold the query keys and stay thin.
- Router loaders are not used to fetch data for now. They can be added later to prefetch with the same query (`queryClient.ensureQueryData`) without changing hooks or screens.

## Consequences
- Screens get loading, error, retry and refetch behavior without writing it, and later screens share one cache.
- The `.api.ts` functions are unit-tested with the client mocked; hooks stay too thin to need tests ([008](008-testing-tools.md)).
- Offline support (E9) can persist the query cache and queue mutations, but how is decided with the sync design.
