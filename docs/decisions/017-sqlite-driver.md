# 017 — SQLite driver

- **Status:** decided
- **Date:** 2026-12-20
- **Issue:** #11
- **Related requirements:** NFR-11, NFR-12

## Context
Drizzle ([004](004-orm-and-migrations.md)) needs a driver to reach the SQLite file ([003](003-database.md)). The backend image is Debian slim with no compiler ([015](015-backend-docker-image.md)), so a native driver must ship prebuilt binaries.

## Options
1. **`better-sqlite3`** — the most used SQLite driver for Node, supported by stable Drizzle; synchronous, so transactions are simple. Native, but its package bundles prebuilt binaries for Linux, macOS and Windows.
2. **Node's built-in `node:sqlite`** — nothing to install or compile; but only the Drizzle 1.0 release candidates support it.

## Decision
**`better-sqlite3`** with stable Drizzle. Its install script (a `node-gyp` build) is denied in `package.json` `allowScripts`, so installs always use the bundled binaries and never need a compiler.

## Consequences
- DAO methods are synchronous, as [backend-architecture.md](../backend-architecture.md) rule 9 expects; ports still return promises.
- Revisit `node:sqlite` once Drizzle 1.0 is stable, to drop the native dependency.
