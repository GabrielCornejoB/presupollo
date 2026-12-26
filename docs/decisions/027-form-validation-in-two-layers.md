# 027 — Form validation in two layers

- **Status:** decided
- **Date:** 2026-12-22
- **Issue:** #30
- **Related requirements:** TX-2, CAT-1, CAT-3, CAT-6, I18N-1, NFR-7

## Context
Comparing the mockups with the API showed two places where the UI needs a rule that the backend owns:
- **Field errors.** The expense form shows "Enter an amount greater than zero" and "Choose a category". For the same mistakes, the API answers "must be greater than 0" and "is required": correct, but written for any field.
- **Starting color.** The new group form opens with a color selected. The rule that picks it, the first color no other group uses (CAT-6), is in the API and only applies when no color is sent.

Business rules live in the backend (NFR-7), and the UI holds no texts for API errors ([010](010-error-message-language.md)).

## Options
1. **Only the API validates** — one place for every rule and text. Forms show general texts, and only after a request.
2. **The API gets a text for each field** — still one place, but the error catalogs grow with every form.
3. **Both validate** — the UI checks the simple rules first, with its own texts, and the API checks everything. A few rules exist twice, and their texts can differ.

## Decision
Option 3.

- **The UI checks first**, before sending: required fields, an amount above zero and a name that isn't blank. Its texts are UI [translations](../frontend-architecture.md#translations), as in the mockups.
- **The API checks everything**, always, and has the final word. Its errors are shown as they come (010): `title` and `detail` at the top of the form, and each `errors` entry under its field.
- **The UI doesn't repeat rules that need stored data**, such as unique names or whether a category still exists.
- **The new group form preselects a color** from the groups already loaded, and sends it. The API keeps its own default for clients that send none.

## Consequences
- The most common mistakes are explained at once, without a request.
- The same mistake can have two texts, depending on which layer finds it. That is accepted.
- A change to one of the repeated rules must be made in both places. If the UI falls behind, the API still rejects bad data.
- If two devices create a group at the same time, both can get the same color, which CAT-6 allows.
