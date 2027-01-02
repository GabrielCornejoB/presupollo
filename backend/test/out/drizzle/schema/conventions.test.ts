/// <reference types="vite/client" />
import { is } from 'drizzle-orm';
import { SQLiteTable } from 'drizzle-orm/sqlite-core';
import { beforeEach, describe, expect, it } from 'vitest';

import { TableConventionChecker } from '#out/drizzle/schema/table-convention-checker.ts';

const tables = Object.values(
    import.meta.glob<Record<string, unknown>>('#out/drizzle/schema/*.table.ts', { eager: true }),
)
    .flatMap((module) => Object.values(module))
    .filter((value) => is(value, SQLiteTable));

// NFR-4, NFR-6: a project-wide check that fails CI when any table breaks the data conventions.
describe('the schema', () => {
    let checker: TableConventionChecker;

    beforeEach(() => {
        checker = new TableConventionChecker();
    });

    describe('GIVEN every table in src/out/drizzle/schema', () => {
        describe('WHEN checking the data conventions', () => {
            it('THEN finds at least one table AND no violations', () => {
                const violations = tables.flatMap((table) => checker.check(table));

                expect(tables.length).toBeGreaterThan(0);
                expect(violations).toEqual([]);
            });
        });
    });
});
