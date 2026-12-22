# 026 — List filters go in the URL

- **Status:** decided
- **Date:** 2026-12-22
- **Issue:** #29
- **Related requirements:** TX-4, NFR-7

## Context
The transaction list has six optional parameters in E1 (two dates, categories, groups, page size and page), and later epics add more. Categories and groups accept several values, so the URL can get long, and some proxies reject URLs over 8 KB. HTTP now has a method for reads with a body, `QUERY` (RFC 10008, June 2026).

## Options
1. **`GET` with query parameters** — works with every tool, but the URL length is limited.
2. **`QUERY` with a body** — the best fit: a safe, repeatable read with no URL limit. It needs OpenAPI 3.2. Tested in December 2026, `express-openapi-validator` 5.9.0 rejects a contract that uses it, `openapi-typescript` 7.13.0 leaves the endpoint out without an error, and `openapi-fetch` 0.17.0 has no call for it.
3. **`POST /transactions/search` with a body** — works with every tool, but `POST` doesn't say that the request only reads.

## Decision
Option 1, with at most 50 values for each filter that takes several. 50 categories and 50 groups make a URL of about 5 KB. More than 50 is a [`VALIDATION_ERROR`](../api/errors.md#VALIDATION_ERROR).

## Consequences
- The contract, its types and the request validation cover the list like any other endpoint ([006](006-api-style.md)).
- Selecting a whole group sends one ID, so normal use stays far below the limit. The limit can be raised without breaking clients, as long as the URL stays under what the hosting chosen in E8 accepts.
- Revisit `QUERY` when the validator and the type generator support OpenAPI 3.2. The filters would stay the same and move to the body.
