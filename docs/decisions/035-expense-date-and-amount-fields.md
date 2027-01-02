# 035 — Date and amount fields of the expense form

- **Status:** decided
- **Date:** 2027-01-02
- **Issue:** #37
- **Related requirements:** TX-2, I18N-1, NFR-1

## Context
The mockups (#27) show the date as a text such as "Today, December 21, 2026", in the app's language, and the amount with thousands separators. A browser's date input shows its own format, in the browser's language. Its number input can't show separators.

## Options
**Date**
1. **The plain date input** — nothing to build, but it doesn't follow the app's language or the mockups.
2. **Our text over an invisible date input** — matches the mockups and opens the device's own picker, with no dependency. The picker follows the browser's language.
3. **shadcn's calendar** — follows the app's language, but adds a dependency and replaces the picker phones already have.

**Amount**
1. **Plain digits** — nothing to format, but a large COP amount is easy to mistype.
2. **A numeric keypad that takes digits only and groups them while typing** — readable, but the field has to keep the caret in place.

## Decision
Option 2 in both cases.

## Consequences
- The date picker is the only part of the form that may not be in the app's language.
- The amount field takes whole pesos only. A currency with decimals needs it to change (E6).
