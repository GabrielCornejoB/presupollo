# 024 — Error texts live in one file per language

- **Status:** decided; how other errors add `errors` is extended by [030](030-domain-errors-name-their-fields.md)
- **Date:** 2026-12-22
- **Issue:** #31
- **Related requirements:** I18N-1, I18N-2, NFR-7

## Context
The backend translates its error texts ([010](010-error-message-language.md)). Error classes held their own title and detail in English ([020](020-self-describing-errors.md)), so every new language would change every class. The request validator also writes its own messages, only in English, and gives a rule's values (such as a maximum) only inside them.

## Options
1. **Every language inside each error class** — an error stays in one place, but each language touches every class and user-facing text stays in the domain.
2. **One file per language, with our own translator** — no dependency, but we would write and maintain plurals, placeholders and fallback.
3. **One file per language, with i18next** — the same library and format as the frontend ([002](002-frontend-framework.md)), with plurals, placeholders and fallback included. One more dependency.

For the validator's messages:
1. **A text per rule, without values** — doesn't depend on the library's wording, but says "is too large" instead of "must be at most 200".
2. **Read the values from the English message** — keeps the useful part, but depends on the wording.

## Decision
Option 3, and option 2 for the validator.

- The texts are in `backend/src/in/http/i18n`, one JSON file per language, keyed by error ID. This replaces the part of 020 that put them in the class. An error class keeps its ID, its status and the values its texts need.
- `ViolationHttpMapper` is the only code that knows the validator's format. It turns each validator error into a rule and its values. A rule or message it doesn't recognize becomes a translated "is not valid", never the validator's English text.
- `ValidationError` moves from the domain to `in/http/errors` and no longer extends `AppError`: validating a request against the contract is the entry point's job, and only valid requests reach the domain.
- Express negotiates `Accept-Language`.

## Consequences
- A new language is one JSON file and its registration in `translator.ts`. A new error is a class, its ID in the domain's `ErrorId`, its texts in every file and its entry in [errors.md](../api/errors.md). Type checking fails if a text is missing.
- The domain has no user-facing text. An error's `message` is only for the logs.
- Upgrading `express-openapi-validator` can reword a message. The user then sees the generic text instead of the specific one, so check `ViolationHttpMapper` when upgrading it.
- `VALIDATION_ERROR` is the only error with an extension member, built by `ProblemHttpMapper`. Another error with its own members will need a general way to add them.
