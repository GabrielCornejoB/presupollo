import { drizzle } from 'drizzle-orm/better-sqlite3';
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Database } from '../database/database.ts';
import { syncColumns } from '../schema/columns.ts';
import { SyncTableDrizzleDao } from './sync-table.drizzle-dao.ts';

const thing = sqliteTable('thing', { ...syncColumns, name: text('name').notNull() });

class ThingDao extends SyncTableDrizzleDao<typeof thing> {
    constructor() {
        super(thing);
    }
}

class RecordingClient {
    readonly statements: string[] = [];

    prepare(sql: string) {
        this.statements.push(sql);
        const statement = {
            raw: () => statement,
            all: () => [],
            get: () => undefined,
            run: () => ({ changes: 0, lastInsertRowid: 0 }),
        };
        return statement;
    }
}

describe('SyncTableDrizzleDao', () => {
    const dao = new ThingDao();
    let client: RecordingClient;
    let db: Database;

    beforeEach(() => {
        client = new RecordingClient();
        db = drizzle({ client: client as never });
    });

    it('excludes soft-deleted rows when listing', () => {
        dao.findAll(db);
        expect(client.statements[0]).toMatch(/where "thing"\."deleted_at" is null$/);
    });

    it('excludes soft-deleted rows when finding by id', () => {
        dao.findById(db, 'some-id');
        expect(client.statements[0]).toMatch(
            /where \("thing"\."deleted_at" is null and "thing"\."id" = \?\)$/,
        );
    });

    it('inserts a row only when its id is not taken', () => {
        dao.insertIfMissing(db, { id: 'some-id', name: 'Thing' });
        expect(client.statements[0]).toMatch(/^insert into "thing" .* on conflict do nothing$/);
    });
});
