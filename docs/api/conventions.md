# API conventions

The API has **one contract for the whole app**: [`openapi.yaml`](openapi.yaml) in this folder. It is written by hand, contract-first ([decisions/006-api-style.md](../decisions/006-api-style.md)): an endpoint is described in the spec before it is built, and every PR that adds or changes endpoints updates the spec in the same PR, so `trunk` always describes the API that exists. Backend and frontend each generate their types from it.

Every endpoint follows the rules below.

## Base path and versioning
- All endpoints live under `/api/v1`.
- Additive changes (new endpoints, new optional fields) stay in `v1`.
- A breaking change gets a new major version (`/api/v2`) next to the old one, recorded in a decision record.

## Format
- JSON (`application/json`, UTF-8) in requests and responses.
- Field names are `camelCase`. The database uses `snake_case`; the persistence layer maps between them.
- Optional fields are always present, with `null` when they have no value, never omitted.
- Enum values are `snake_case` strings (e.g. `"credit_card"`).
- A single resource is returned as the bare object. A list is always an object with an `items` array (see [Pagination](#pagination)).

## IDs
- UUID v7 strings (e.g. `"01938a2e-7c4b-7d2a-9f1e-3b5c6d7e8f90"`).
- On create the client may send the `id` (NFR-4); the server generates one when it is missing. Creating with an `id` that already exists returns a `conflict` error.

## Dates and times
- Calendar dates (a transaction date, a statement cut-off date): `YYYY-MM-DD`, with no time zone.
- Timestamps: RFC 3339 in UTC with a `Z` suffix and milliseconds, e.g. `"2026-12-11T14:03:00.000Z"`.

## Money
- Always an object: `{ "amountMinor": 120000, "currency": "COP" }` (NFR-6).
- `amountMinor` is an integer in the currency's minor units. It may be negative only where a field says so.
- `currency` is an uppercase ISO 4217 code.
- Never a float, and never a decimal string.

## Errors
Every error is an [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) Problem Details object, sent with `Content-Type: application/problem+json`.

```json
{
  "type": "/problems/validation-error",
  "title": "The request is not valid",
  "status": 400,
  "detail": "2 fields are not valid",
  "instance": "/api/v1/transactions",
  "errors": [
    { "pointer": "#/amount/amountMinor", "detail": "must be an integer" },
    { "pointer": "#/date", "detail": "must be a date (YYYY-MM-DD)" }
  ]
}
```

- `type` is the stable identifier of the problem: a relative URI `/problems/<name>`. Clients decide what to do, and the UI picks the translated message (I18N-1), from `type` only.
- `title` and `detail` are English text for developers. The UI never shows them.
- `status` repeats the HTTP status code. `instance` is the request path.
- `validation-error` adds an `errors` array: one entry per invalid field, with a `detail` and either a `pointer` (a JSON Pointer into the request body, as in the RFC: `#/date`) or a `parameter` (the name of a query or path parameter).
- Unexpected failures return `internal-error` and never expose internals (stack traces, SQL).

| `type` | Status | When |
|---|---|---|
| `/problems/validation-error` | 400 | The request doesn't match the contract or breaks a business rule |
| `/problems/not-found` | 404 | The resource doesn't exist or is deleted |
| `/problems/conflict` | 409 | The request conflicts with the current state (e.g. an `id` that already exists) |
| `/problems/internal-error` | 500 | Anything unexpected |

New problem types are added to this table in the PR that introduces them.

## Pagination
Lists that grow (e.g. transactions) are paginated with a page token:

- Request: `GET /api/v1/transactions?pageSize=50&page=<token>`. Leave out `page` for the first page.
- Response: `{ "items": [...], "nextPage": "<token>" }`. Send `nextPage` back as `page` to get the next page; it is `null` on the last page.
- `pageSize` defaults to 50, maximum 200.
- The token is opaque: clients never build or parse it. The server encodes the position after the last row returned (the list's sort key plus `id`).

There are no page numbers, no jumping to page N and no total count, on purpose. A token marks a position in the data, not an offset, so rows never repeat or get skipped when records are added or deleted while paging (e.g. from another device after sync). No count query runs on every request, and it fits an infinite-scroll list on a phone (NFR-1).

Small lists that stay small (e.g. categories) are not paginated but still return `{ "items": [...] }`.

## Sync fields
Every record is sync-ready (NFR-4), and the API exposes it:

- Every resource includes `id`, `createdAt`, `updatedAt` and `version`.
- The server sets `createdAt`, `updatedAt` and `version`; values sent by the client for them are ignored.
- `DELETE` is a soft delete and returns `204 No Content`. Deleted records are not returned by normal reads (`404` for a single one).
- How conflicts are resolved (NFR-5) and the "changes since" feed for sync are designed in E9; the fields above are all they need.
