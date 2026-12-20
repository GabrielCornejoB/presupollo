/// <reference types="vite/client" />
import { is } from 'drizzle-orm';
import { SQLiteTable } from 'drizzle-orm/sqlite-core';
import { describe, expect, it } from 'vitest';

import { TableConventionChecker } from './table-convention-checker.ts';

const tables = Object.values(
    import.meta.glob<Record<string, unknown>>('./*.table.ts', { eager: true }),
)
    .flatMap((module) => Object.values(module))
    .filter((value) => is(value, SQLiteTable));

// NFR-4, NFR-6: fails CI when any table breaks the data conventions.
describe('every table in the schema', () => {
    it('is found', () => {
        expect(tables.length).toBeGreaterThan(0);
    });

    it('follows the data conventions', () => {
        const checker = new TableConventionChecker();
        expect(tables.flatMap((table) => checker.check(table))).toEqual([]);
    });
});
