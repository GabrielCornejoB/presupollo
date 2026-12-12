# 002 — Frontend framework

- **Status:** decided
- **Date:** 2026-12-11
- **Issue:** #7
- **Related requirements:** NFR-1, NFR-7, I18N-1, I18N-2, I18N-3

## Context
Each epic ships a simple web UI. Later (E9) it becomes an installable PWA with offline support, so PWA support matters. The UI must also support several languages, English by default (I18N-1 to I18N-3), so i18n support matters too.

**Constraints:** React or Angular; mobile-friendly; client-side rendered static build, no SSR and no container (see [007](007-frontend-hosting.md)).

## Options
1. **React** (e.g. with Vite) — light, flexible, big ecosystem for charts and PWA; more choices to make myself.
2. **Angular** — batteries included (routing, forms, HTTP, PWA package); more structure, heavier. Its built-in i18n builds one bundle per language, so switching language at runtime (I18N-3) needs a third-party library anyway.

## Decision
Option 1: **React with TypeScript, built with Vite**, as a client-side rendered single-page app that builds to static files ([007](007-frontend-hosting.md)).

- **i18n (I18N-1 to I18N-3):** react-i18next (i18next) with one JSON translation file per language. English is the default and the fallback for missing keys; the language can be switched at runtime and the choice remembered. Built in E1.
- **PWA (NFR-1, E9):** vite-plugin-pwa (Workbox) adds the web app manifest and the service worker later, without changing the framework or the build.
- **Routing:** TanStack Router, with routes defined in code (no file-based routing plugin). Route params and search params are typed, and each route validates its search params with a schema, so filters kept in the URL (period, category, payment method) are type-checked like the API types ([006](006-api-style.md)). Chosen over React Router, whose params are untyped strings outside its framework mode, and Wouter, which only matches URLs.
- **API access:** a typed client generated from the API contract ([006](006-api-style.md)).

## Consequences
- TanStack Router has a smaller community than React Router; pin its version and read release notes when upgrading.
- Fewer things come built in than with Angular: libraries for state, forms or charts are chosen when a feature needs them, not up front.
- Vite and Vitest share the same configuration, which keeps the frontend unit tests simple ([008](008-testing-tools.md)).
- How the UI is styled for a phone screen first (NFR-1) is chosen when the frontend is scaffolded.
