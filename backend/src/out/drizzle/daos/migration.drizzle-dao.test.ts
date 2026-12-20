import { drizzle } from 'drizzle-orm/better-sqlite3';
import { describe, expect, it } from 'vitest';

import { MigrationDrizzleDao } from './migration.drizzle-dao.ts';

const databaseReturning = (...rows: unknown[]) => {
    const client = {
        prepare: () => ({ get: () => rows.shift() }),
    };
    return drizzle({ client: client as never });
};

describe('MigrationDrizzleDao.lastAppliedAt', () => {
    const dao = new MigrationDrizzleDao();

    it('is null when no migration was ever applied', () => {
        expect(dao.lastAppliedAt(databaseReturning(undefined))).toBeNull();
    });

    it('is null when the migrations table is empty', () => {
        expect(
            dao.lastAppliedAt(databaseReturning({ name: '__drizzle_migrations' }, { last: null })),
        ).toBeNull();
    });

    it('is the time of the newest applied migration', () => {
        expect(
            dao.lastAppliedAt(databaseReturning({ name: '__drizzle_migrations' }, { last: 200 })),
        ).toBe(200);
    });
});
