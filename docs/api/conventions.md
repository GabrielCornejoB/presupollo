# API conventions

The API has **one contract for the whole app**: [`openapi.yaml`](openapi.yaml) in this folder. It is written by hand, contract-first ([decisions/006](../decisions/006-api-style.md)): an endpoint is described in the spec before it is built, so the spec can have endpoints that don't work yet. Changes to it follow [process.md](../process.md#changing-the-contract). Backend and frontend each generate their types from it.

Every endpoint follows the rules below. The error types the backend can return are listed in [errors.md](errors.md).

## Base path and versioning
- All endpoints live under `/api/v1`.
- Additive changes (new endpoints, new optional fields) stay in `v1`.
- A breaking change gets a new major version (`/api/v2`) next to the old one, recorded in a decision record.

## Format
- JSON (`application/json`, UTF-8) in requests and responses.
- Field names are `camelCase`. The database uses `snake_case`; the backend's persistence adapters map between them.
- In responses, a resource's optional fields are always present, with `null` when they have no value, never omitted. Requests may leave them out (see [Writing](#writing)). Error responses follow their own rule (see [Errors](#errors)).
- Enum values are `snake_case` strings (e.g. `"credit_card"`).
- A single resource is returned as the bare object. A list is always an object with an `items` array (see [Pagination](#pagination)).

## Writing
- **Create:** `POST` on the collection returns `201 Created` with the created resource.
- **Edit:** `PATCH` on the resource returns `200 OK` with the updated resource ([decisions/025](../decisions/025-partial-updates.md)). The body holds only the fields to change, at least one:
  - A field left out keeps its value.
  - `null` clears a field, and only optional fields accept it.
  - An object such as [money](#money) is replaced whole.
- **Delete:** `DELETE` returns `204 No Content`.
- A request body accepts only the fields the client can set. Any other field, including the ones the server sets (`createdAt`, `updatedAt`, `version`), is a [`VALIDATION_ERROR`](errors.md#VALIDATION_ERROR).

## Filters
- Filters are query parameters, and different filters combine with *and* unless the endpoint says otherwise.
- A filter that takes several values repeats its parameter, named in the singular: `?categoryId=<id>&categoryId=<id>`. It accepts up to 50 values ([decisions/026](../decisions/026-list-filters-in-the-url.md)).
- Date ranges use `dateFrom` and `dateTo`. Both days are included, and either can be left out.
- A valid filter that matches nothing returns an empty list, not an error, even if it names a record that doesn't exist.

## IDs
- UUID v7 strings (e.g. `"01938a2e-7c4b-7d2a-9f1e-3b5c6d7e8f90"`).
- On create the client may send the `id` (NFR-4); the server generates one when it is missing. Creating with an `id` that already exists returns an [`ID_ALREADY_EXISTS`](errors.md#ID_ALREADY_EXISTS) error.

## Dates and times
- Calendar dates (a transaction date, a statement cut-off date): `YYYY-MM-DD`, with no time zone.
- Timestamps: RFC 3339 in UTC with a `Z` suffix and milliseconds, e.g. `"2026-12-11T14:03:00.000Z"`.

## Money
- Always an object: `{ "amountMinor": 12000000, "currency": "COP" }` is COP 120,000.00 (NFR-6).
- `amountMinor` is an integer in the currency's minor units. It may be negative only where a field says so.
- Each currency has its ISO 4217 number of decimals ([decisions/022](../decisions/022-currency-decimals.md)):

  | Currency | Decimals | Example | `amountMinor` |
  |---|---|---|---|
  | COP | 2 | COP 120,000.00 | `12000000` |
  | USD | 2 | USD 10.00 | `1000` |

  The backend accepts only the currencies the endpoint lists; USD is defined here but not accepted yet. How many decimals the UI shows is a separate choice; it may show COP as whole pesos.
- `currency` is an uppercase ISO 4217 code.
- Never a float, and never a decimal string.

## Errors
Every error is an [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) Problem Details object, sent with `Content-Type: application/problem+json`.

```json
{
  "type": "https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md#VALIDATION_ERROR",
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

**Members.** Every error has the five standard members, always present and never `null`:

| Member | Value |
|---|---|
| `type` | URI of the error's entry in [errors.md](errors.md) on `trunk`: `https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md#<ID>`. The fragment is the error's ID. |
| `title` | Short summary of the error type, written for the user, in the response language. The same for every occurrence of the type. |
| `status` | The HTTP status code, repeated. |
| `detail` | Explanation of this occurrence, written for the user, in the response language. |
| `instance` | The request path. |

An error type may add **extension members** (like `errors` above). Each type sends only the extension members its entry in [errors.md](errors.md) lists; members it doesn't define are left out, not sent as `null`. The "always present, `null` when empty" rule for resources doesn't apply to errors.

**Rules.**
- Every error type has an ID in `UPPER_SNAKE_CASE` (e.g. `BUDGET_PERIOD_CLOSED`) and an entry in [errors.md](errors.md): status, title, when it happens, how to fix it and its extension members.
- Clients decide what to do (retry, go back, reload) from the ID (the fragment of `type`), never by parsing `title` or `detail`.
- Any error caused by specific fields says which ones in `errors`, in the format of [`VALIDATION_ERROR`](errors.md#VALIDATION_ERROR), so a form can show each message next to its field.
- The UI shows `title`, `detail` and the `detail` of each entry in `errors` as they come. It holds no texts for API errors ([decisions/010](../decisions/010-error-message-language.md)); the texts of the checks a form makes before sending are its own ([decisions/027](../decisions/027-form-validation-in-two-layers.md)).
- A request that doesn't match the contract returns [`VALIDATION_ERROR`](errors.md#VALIDATION_ERROR). A broken business rule returns its own error, not `VALIDATION_ERROR`.
- Anything unexpected returns [`INTERNAL_ERROR`](errors.md#INTERNAL_ERROR) and never exposes internals (stack traces, SQL). Internals go to the server logs.

### Language of error texts
The language of `title` and `detail` (and the `detail` of each `errors` entry) is negotiated with the `Accept-Language` request header, as RFC 9457 suggests (I18N-1, I18N-2):

- The frontend sends `Accept-Language` with the language the user chose in the app (I18N-3), not the browser's default.
- The backend picks the best supported language from the header (`en`, `es`), honoring `q` weights. With no header, or no supported language in it, it answers in English (I18N-2). Same if a text has no translation yet in the chosen language.
- The response says which language it used with `Content-Language` (e.g. `Content-Language: es`) and sends `Vary: Accept-Language`.
- Translations of every error text live in the backend, in English and Spanish. Adding an error type adds its texts in both.

```http
GET /api/v1/transactions/01938a2e-7c4b-7d2a-9f1e-3b5c6d7e8f90
Accept-Language: es

HTTP/1.1 404 Not Found
Content-Type: application/problem+json
Content-Language: es
Vary: Accept-Language

{
  "type": "https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md#NOT_FOUND",
  "title": "No se encontró el recurso",
  "status": 404,
  "detail": "La transacción no existe o se eliminó",
  "instance": "/api/v1/transactions/01938a2e-7c4b-7d2a-9f1e-3b5c6d7e8f90"
}
```

## Pagination
Lists that grow (e.g. transactions) are paginated with a page token:

- Request: `GET /api/v1/transactions?pageSize=50&page=<token>`. Leave out `page` for the first page.
- Response: `{ "items": [...], "nextPage": "<token>" }`. Send `nextPage` back as `page` to get the next page; it is `null` on the last page.
- `pageSize` defaults to 50, maximum 200.
- Filters aren't part of the token: send the same ones with every page.
- The token is opaque: clients never build or parse it. The server encodes the position after the last row returned (the list's sort key plus `id`). A token it can't read is a [`VALIDATION_ERROR`](errors.md#VALIDATION_ERROR) on `page`.

There are no page numbers, no jumping to page N and no total count, on purpose. A token marks a position in the data, not an offset, so rows never repeat or get skipped when records are added or deleted while paging (e.g. from another device after sync). No count query runs on every request, and it fits an infinite-scroll list on a phone (NFR-1).

Small lists that stay small (e.g. categories) are not paginated but still return `{ "items": [...] }`.

## Sync fields
Every record is sync-ready (NFR-4), and the API exposes it:

- Every resource includes `id`, `createdAt`, `updatedAt` and `version`.
- The server sets `createdAt`, `updatedAt` and `version`. Clients can't send them ([Writing](#writing)).
- `DELETE` is a soft delete. Deleted records are not returned by normal reads (`404` for a single one).
- How conflicts are resolved (NFR-5) and the "changes since" feed for sync are designed in E9; the fields above are all they need.
