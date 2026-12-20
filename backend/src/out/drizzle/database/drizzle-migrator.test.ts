import { drizzle } from 'drizzle-orm/better-sqlite3';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MigrationDrizzleDao } from '../daos/migration.drizzle-dao.ts';
import { DrizzleMigrator } from './drizzle-migrator.ts';

vi.mock('drizzle-orm/migrator');

const migration = (folderMillis: number) => ({ sql: [], bps: true, hash: '', folderMillis });

describe('DrizzleMigrator.pendingMigrationCount', () => {
    const db = drizzle.mock();
    const dao = new MigrationDrizzleDao();
    const migrator = new DrizzleMigrator(db, dao, '/app/migrations');

    beforeEach(() => {
        vi.mocked(readMigrationFiles).mockReturnValue([migration(100), migration(200)]);
    });

    it('reads the migrations folder', () => {
        vi.spyOn(dao, 'lastAppliedAt').mockReturnValue(200);
        migrator.pendingMigrationCount();
        expect(readMigrationFiles).toHaveBeenCalledWith({ migrationsFolder: '/app/migrations' });
    });

    it('counts every migration when none was ever applied', () => {
        vi.spyOn(dao, 'lastAppliedAt').mockReturnValue(null);
        expect(migrator.pendingMigrationCount()).toBe(2);
    });

    it('counts the migrations newer than the last applied one', () => {
        vi.spyOn(dao, 'lastAppliedAt').mockReturnValue(100);
        expect(migrator.pendingMigrationCount()).toBe(1);
    });

    it('counts nothing when the database is up to date', () => {
        vi.spyOn(dao, 'lastAppliedAt').mockReturnValue(200);
        expect(migrator.pendingMigrationCount()).toBe(0);
    });
});
