/// <reference types="vite/client" />
import {
    generateSQLiteDrizzleJson,
    generateSQLiteMigration,
    type DrizzleSQLiteSnapshotJSON,
} from 'drizzle-kit/api';
import { describe, expect, it } from 'vitest';

const tableModules = import.meta.glob('./*.table.ts', { eager: true });
const snapshots = import.meta.glob<DrizzleSQLiteSnapshotJSON>(
    '../../../../migrations/meta/*_snapshot.json',
    { eager: true, import: 'default' },
);

describe('the committed migrations', () => {
    it('match the schema, so no `npm run db:generate` was forgotten', async () => {
        const latest = Object.entries(snapshots)
            .toSorted(([a], [b]) => a.localeCompare(b))
            .at(-1)?.[1];
        if (!latest) throw new Error('No migration snapshot found');
        const schema = await generateSQLiteDrizzleJson(
            Object.assign({}, ...Object.values(tableModules)),
        );

        expect(await generateSQLiteMigration(latest, schema)).toEqual([]);
    });
});
