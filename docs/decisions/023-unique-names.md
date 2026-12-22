# 023 — Unique names

- **Status:** decided
- **Date:** 2026-12-22
- **Issue:** #28
- **Related requirements:** CAT-1, CAT-1c, CAT-2, CAT-3, CAT-3a, NFR-4

## Context
Categories, category groups and payment methods are picked by name, so two live records of the same kind must not share one. That raises three questions:
- **When two names are the same.** The names are in Spanish and English, so the comparison must also work for letters such as `É` and `Ñ`.
- **Where category names must be unique.** Deleting a group moves its categories to *Ungrouped* (CAT-3a), and a category can be moved to another group.
- **Where the rule is enforced.** The domain checks it, but the database should also stop duplicates that slip past it.

SQLite's `NOCASE` collation and its `lower()` function only fold ASCII letters: they treat `CAFE` and `cafe` as the same name, but not `CAFÉ` and `café`.

## Options
**Comparing names**
1. **`COLLATE NOCASE` on `name`** — no extra column, but misses accented capitals.
2. **A unique index on `lower(name)`** — the same ASCII-only gap.
3. **A `name_key` column computed by the domain** — JavaScript handles Unicode case and normalization. It costs one more column, and every write must keep the two columns in step.

**Scope of category names**
1. **Unique within a group** — the same name can be used in two groups (e.g. *Other*). Moving a category or deleting a group can then collide with a name already in the target group, which needs a rule to rename or block.
2. **Unique across all groups** — never collides, at the cost of not reusing a name in two groups.

**Accents**
1. **Ignored** — catches more typos, but `año` and `ano` would be the same name, and in Spanish an accent can change the word.
2. **Kept** — only case and spacing are ignored.

## Decision
- **Comparison:** option 3. `name` keeps what I typed, trimmed. `name_key` is what gets compared: whitespace runs collapsed to one space, Unicode-normalized (NFC) and lowercased. So `CAFÉ` and ` café ` are the same name. The domain computes `name_key` in one shared function; the API never returns it.
- **Scope:** category names are unique across all groups. Group names are unique among groups, and payment method names among payment methods.
- **Accents:** kept, so `Cafe` and `Café` are different names.
- **Enforcement:** each table has a unique index on `name_key` over its live rows (`deleted_at is null`). Deleting a record frees its name. The domain checks first, so a duplicate gets its own error rather than a database error.
- **Built-in records** (*Ungrouped*, *Uncategorized*) are stored with their English names, which are taken like any other name. The Spanish translations the UI shows are not reserved.

## Consequences
- The database guards the rule even if a code path skips the domain check.
- Every write that changes a name must also set `name_key`.
- Once offline sync arrives (E9), two devices could each create the same name while offline, and the second would hit the unique index when it syncs. E9 decides how to resolve it (NFR-5), e.g. by renaming the later one.
- I could create my own "Sin categoría" next to the built-in *Uncategorized*, which shows as "Sin categoría" in Spanish. If that turns out confusing, reserve the translations later.
- Renaming a record to a different case (`groceries` → `Groceries`) is allowed: its own `name_key` doesn't count as a duplicate.
