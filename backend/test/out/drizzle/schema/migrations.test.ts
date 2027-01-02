/// <reference types="vite/client" />
import {
    generateSQLiteDrizzleJson,
    generateSQLiteMigration,
    type DrizzleSQLiteSnapshotJSON,
} from 'drizzle-kit/api';
import { describe, expect, it } from 'vitest';

const tableModules = import.meta.glob('#out/drizzle/schema/*.table.ts', { eager: true });
const snapshots = import.meta.glob<DrizzleSQLiteSnapshotJSON>(
    '../../../../migrations/meta/*_snapshot.json',
    { eager: true, import: 'default' },
);

// A project-wide check: fails CI when the schema changed without `npm run db:generate`.
describe('the committed migrations', () => {
    describe('GIVEN the latest migration snapshot AND the current schema', () => {
        describe('WHEN diffing them', () => {
            it('THEN finds no change to migrate', async () => {
                const latest = Object.entries(snapshots)
                    .toSorted(([a], [b]) => a.localeCompare(b))
                    .at(-1)?.[1];
                if (!latest) throw new Error('No migration snapshot found');
                const schema = await generateSQLiteDrizzleJson(
                    Object.assign({}, ...Object.values(tableModules)),
                );

                const statements = await generateSQLiteMigration(latest, schema);

                expect(statements).toEqual([]);
            });
        });
    });
});
