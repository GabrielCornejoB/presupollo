# API error types

Every error type the backend can return. The error format is described in [conventions.md](conventions.md#errors).

Each error has an **ID** in `UPPER_SNAKE_CASE` (e.g. `BUDGET_PERIOD_CLOSED`). Its `type` URI points at this file on `trunk`, with the ID as the fragment:

```
https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md#VALIDATION_ERROR
```

**Rule:** a PR that adds or changes an error in the backend adds or updates its entry here in the same PR. An error that isn't listed here must not be returned. IDs are never renamed or reused; a retired error is marked as removed.

Each entry gives:
- **Status:** the HTTP status code.
- **Title:** the `title` sent with it, in English. The backend holds its English and Spanish texts and answers in the language negotiated with `Accept-Language` ([conventions](conventions.md#language-of-error-texts)); adding an error adds both, in `backend/src/in/http/i18n`.
- **When:** what causes it.
- **How to fix:** what the client or user can do about it.
- **Extension members:** the members it sends besides the five standard ones, or "none".

## Generic errors
Errors that any endpoint can return, not tied to a business rule.

<a id="VALIDATION_ERROR"></a>
### VALIDATION_ERROR
- **Status:** 400
- **Title:** The request is not valid
- **When:** the request doesn't match the API contract (`openapi.yaml`): a missing or unknown field, a wrong type or format, a value out of range.
- **How to fix:** correct the fields listed in `errors` and send the request again.
- **Extension members:**
  - `errors`: array with one entry per invalid field. Each entry has a `detail` (in the response language, written for the user) and either a `pointer` (a JSON Pointer into the request body, e.g. `#/amount/amountMinor`) or a `parameter` (the name of the invalid query or path parameter).

<a id="NOT_FOUND"></a>
### NOT_FOUND
- **Status:** 404
- **Title:** The resource was not found
- **When:** no resource exists at this path, or it was deleted.
- **How to fix:** check the ID; reload the data, since the resource may have been deleted on another device.
- **Extension members:** none.

<a id="ID_ALREADY_EXISTS"></a>
### ID_ALREADY_EXISTS
- **Status:** 409
- **Title:** A resource with this ID already exists
- **When:** a create request sends an `id` that is already used ([conventions](conventions.md#ids)).
- **How to fix:** if the earlier create succeeded (e.g. a retried request), fetch that resource instead; otherwise generate a new ID.
- **Extension members:** none.

<a id="INTERNAL_ERROR"></a>
### INTERNAL_ERROR
- **Status:** 500
- **Title:** Something went wrong on the server
- **When:** any failure the backend didn't expect. Internals (stack traces, SQL) are logged, never returned.
- **How to fix:** nothing the client can change; try again later and check the server logs.
- **Extension members:** none.

<a id="SERVICE_UNAVAILABLE"></a>
### SERVICE_UNAVAILABLE
- **Status:** 503
- **Title:** The service is not available
- **When:** the API is running but can't serve requests: its database can't be read, has pending migrations, or lacks its built-in records. Returned by `GET /health`; `detail` says which check failed.
- **How to fix:** nothing the client can change; try again later. On the server, check the database and run the migrate step.
- **Extension members:** none.

## Business rule errors
None yet. Each business rule the backend enforces gets its own error here, named after the rule (e.g. `BUDGET_PERIOD_CLOSED`), with the requirement ID it comes from.
