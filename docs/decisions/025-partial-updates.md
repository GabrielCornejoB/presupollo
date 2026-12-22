# 025 — Partial updates

- **Status:** decided
- **Date:** 2026-12-22
- **Issue:** #29
- **Related requirements:** TX-1, CAT-1, CAT-3, NFR-4, NFR-5

## Context
E1 has the first endpoints that edit records, so the API needs one way to send an edit. Two things matter:
- Later epics add fields to the same records (e.g. a transaction's type and period type), and an older client may still be running when they do, such as an installed PWA.
- Records carry a `version` (NFR-4), so an edit could also check that the client saw the latest one.

## Options
**Method**
1. **`PUT`, full replace** — one body schema could serve create and edit. But a client that doesn't know a new field leaves it out, so the server must guess whether to keep it, clear it or reject the request.
2. **`PATCH` with only the changed fields** — a field left out always means "unchanged", so new fields are safe. It needs a second body schema per resource.
3. **`PATCH` with JSON Patch (RFC 6902)** — a list of operations. Precise, but heavy for flat records.

**Concurrent edits**
1. **Reject an edit based on an old `version`** — nothing is overwritten unseen, but every client must handle the conflict.
2. **Last write wins** — simple, and what NFR-5 asks for to start with.

## Decision
- **Method:** option 2. The body follows the idea of JSON Merge Patch (RFC 7396), sent as plain `application/json`: left out means unchanged, and `null` clears. Unlike it, a nested object such as money is replaced whole, because an amount without its currency has no meaning. The rules are in [api/conventions.md](../api/conventions.md#writing).
- **Concurrent edits:** option 2. Every edit increments `version`, but the request doesn't send it.

## Consequences
- Adding an optional field to a resource doesn't break clients that don't know it.
- Two edits to different fields of the same record both survive, since each sends only its own.
- Every editable resource has a create schema and an update schema in the contract. The backend must tell a missing field from a `null` one.
- An edit made on stale data silently overwrites the same field. With one user and no offline mode that is unlikely; E9 designs conflict handling (NFR-5) and can add an optional version check without breaking clients.
