# 010 — Error messages are translated by the backend

- **Status:** decided
- **Date:** 2026-12-12
- **Issue:** #7
- **Related requirements:** I18N-1, I18N-2, I18N-3

## Context
The UI is shown in English or Spanish (I18N-1 to I18N-3), and that includes the errors the API returns. API errors are RFC 9457 Problem Details ([api/conventions.md](../api/conventions.md#errors)), whose `title` and `detail` are human-readable text. Someone has to turn each error into text in the user's language: the backend or the frontend.

## Options
1. **Frontend translates by error ID** — the API sends English texts for developers; the frontend keeps its own message for every error ID. Every error text is duplicated in the frontend, and a new backend error shows nothing useful until the frontend adds its message. The `detail` of one occurrence (which field, which value) can't be shown without rebuilding it on the client.
2. **Backend translates, negotiated with `Accept-Language`** — the way RFC 9457 suggests: the client asks for a language, the backend answers in it (or in its default) and says which in `Content-Language`. The frontend shows `title` and `detail` as they come.

## Decision
Option 2.

- The frontend sends `Accept-Language` with the language the user chose in the app (I18N-3).
- The backend answers in the best supported language from that header, falling back to English (I18N-2), and sets `Content-Language` and `Vary: Accept-Language`.
- The backend holds the English and Spanish texts of every error. The frontend holds no error texts; it uses the error ID only to decide what to do, never to pick a message.
- The details are in [api/conventions.md](../api/conventions.md#language-of-error-texts) and [api/errors.md](../api/errors.md).

## Consequences
- An error's texts live in one place, next to the rule that raises it, and a new error is shown in the right language without a frontend change.
- The backend needs its own small translation setup (English and Spanish) and has to parse `Accept-Language`. Built when i18n is built (E1); until then English is the only language, which the negotiation allows.
- `title` and `detail` are now user-facing, so they must be written for the user and never carry internals. Internals go to the server logs.
- Texts outside errors stay translated in the frontend (react-i18next, [002](002-frontend-framework.md)), so translations live in two places: UI texts in the frontend, error texts in the backend.
