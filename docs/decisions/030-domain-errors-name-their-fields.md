# 030 — Domain errors name their fields

- **Status:** decided
- **Date:** 2026-12-26
- **Issue:** #32
- **Related requirements:** CAT-1, CAT-2, CAT-3, I18N-1

## Context
Any error caused by specific fields must say which ones in `errors` ([conventions](../api/conventions.md#errors)). Only `VALIDATION_ERROR` could do it, and [024](024-error-text-catalogs.md) left open how other errors would. `NAME_ALREADY_EXISTS` and `REFERENCE_NOT_FOUND` are the first ones that need it, and they are thrown by the domain, which knows nothing about JSON.

## Options
1. **The problem mapper knows which field each error is about** — the domain stays as it is, but every new error changes the mapper, which [020](020-self-describing-errors.md) avoids.
2. **Errors build their own `errors` member** — any member is possible, but the domain would write JSON Pointers and translated texts.
3. **Errors list the names of their fields** — the domain says what is wrong, and the mapper builds the pointers and texts.

## Decision
Option 3. `AppError` has `fields`, empty by default. Each entry has the field's name and the values its text needs. `ProblemHttpMapper` turns it into a `pointer` (`#/<name>`) and a `detail`, using the error's own `detail` text with the field's values.

## Consequences
- A new error with fields is still one class, its texts and its entry in [errors.md](../api/errors.md).
- An error can name several fields, each with its own text, as #33 needs when more than one reference is missing.
- Field names in the domain must match those in the API. If they ever differ, the handler has to translate them.
- Extension members other than `errors` still have no general way. Add one when an error needs it.
