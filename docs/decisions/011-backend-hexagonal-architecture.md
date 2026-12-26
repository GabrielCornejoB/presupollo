# 011 — Backend architecture: hexagonal

- **Status:** decided; a mapper for every entity is partly superseded by [019](019-inline-minimal-mapping.md)
- **Date:** 2026-12-12
- **Issue:** #8
- **Related requirements:** NFR-7, NFR-13

## Context
The backend needs a layering before it is scaffolded. Business rules must live in a domain layer with unit tests (NFR-7), and those tests mock every dependency and do no I/O (NFR-13).

## Options
1. **Layers** (HTTP → application services → domain → persistence) — few concepts and files. Services call persistence directly, so what the core needs from the database is not spelled out.
2. **Hexagonal** (ports and adapters) — the core owns the interfaces it needs and depends on nothing. More classes and files per entity. I already use it in another project (`vgcalc`).

## Decision
Option 2, described in [backend-architecture.md](../backend-architecture.md).

- **Repository adapter and DAO for every entity.** Use cases see only the port, which the adapter implements and a DAO can't. Keeping queries in the DAO leaves the adapter with transactions and mapping. Creating a DAO only when needed would save files, but leave two ways of writing the same thing.
- **No barrel files.** `#domain/*`, `#in/*`, `#out/*` and `#config/*` point at the files. Barrels need upkeep and make import cycles easier to create.
- **Boundaries are checked by a lint rule** in CI, not by splitting the code into packages.

## Consequences
- Use cases are unit-tested with plain fakes of their ports.
- A simple entity still needs a port, an adapter, a DAO and mappers, some of them pass-through.
- Where [004](004-orm-and-migrations.md) says "persistence layer", it is now `out/`; where [008](008-testing-tools.md) says "application services", they are the use cases.
