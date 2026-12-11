# API conventions

The API has **one contract for the whole app**: [`openapi.yaml`](openapi.yaml) in this folder. It is added once the API style is decided ([decisions/006-api-style.md](../decisions/006-api-style.md)) and grows with every epic: each PR that adds or changes endpoints updates the contract in the same PR, so `trunk` always describes the API that exists.

## Conventions (to be finalized)
- **Base path:** `/api/v1`
- **Format:** JSON, `camelCase` fields.
- **IDs:** UUID strings.
- **Dates:** ISO 8601; dates as `YYYY-MM-DD`, timestamps in UTC.
- **Money:** `{ "amountMinor": 120000, "currency": "COP" }` — never floats (NFR-6).
- **Errors:** one error shape for every endpoint, e.g. `{ "error": { "code": "...", "message": "...", "details": {...} } }`.
- **Pagination:** cursor-based for lists that grow (transactions).
- **Sync-ready:** responses include `updatedAt` and `version`; deletes are soft.
