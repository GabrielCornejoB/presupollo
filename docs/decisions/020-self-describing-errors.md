# 020 — Errors describe their own response

- **Status:** decided; where texts and extension members live is superseded by [024](024-error-text-catalogs.md)
- **Date:** 2026-12-21
- **Issue:** #12
- **Related requirements:** NFR-7, I18N-1

## Context
Domain errors carried only an ID and values. Their status, title and detail texts lived in one file in `in/http`, and the problem mapper chose among them and built the extension members. Every new error changed three places, and the file and the mapper would grow with each business rule.

## Options
1. **Errors carry ID and values; `in/http` describes them** — the domain stays free of HTTP and user-facing text, but what an error means is spread out.
2. **Errors declare a kind; `in/http` maps kind to status** — texts and logic move into the class, and the domain still knows no HTTP.
3. **Errors declare everything, status included** — one class is the whole definition. The domain knows an HTTP concept.

## Decision
Option 3. REST is the only entry point, so a status per error costs little and keeps each error complete. Each class holds its ID, status, title, detail and extension members, and the logic that builds them. `in/http` only adds `type` and `instance`, and decides which class a framework error becomes.

## Consequences
- A new error is one class and its entry in [errors.md](../api/errors.md); the mapper doesn't change.
- User-facing text is in the domain. When translation is built ([010](010-error-message-language.md)), titles and details take the language.
- A second entry point that isn't HTTP would ignore `status` or need its own mapping.
- `ValidationError` reads the path format of the request validator.
