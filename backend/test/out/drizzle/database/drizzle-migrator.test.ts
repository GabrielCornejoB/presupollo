import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import type { MigrationMeta } from 'drizzle-orm/migrator';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { MigrationDrizzleDao } from '#out/drizzle/daos/migration.drizzle-dao.ts';
import { DrizzleMigrator } from '#out/drizzle/database/drizzle-migrator.ts';

vi.mock('drizzle-orm/migrator');

const migrationAt = (folderMillis: number): MigrationMeta => ({ folderMillis }) as any;

describe('DrizzleMigrator', () => {
    let db: BetterSQLite3Database;
    let dao: Mocked<MigrationDrizzleDao>;
    let migrator: DrizzleMigrator;

    beforeEach(() => {
        db = {} as any;
        dao = { lastAppliedAt: vi.fn() };
        migrator = new DrizzleMigrator(db, dao, '/app/migrations');
        vi.mocked(readMigrationFiles).mockReturnValue([migrationAt(100), migrationAt(200)]);
    });

    describe('pendingMigrationCount', () => {
        describe('GIVEN no migration was ever applied', () => {
            describe('WHEN counting pending migrations', () => {
                it('THEN reads the migrations folder AND counts every committed migration', () => {
                    dao.lastAppliedAt.mockReturnValue(null);

                    const count = migrator.pendingMigrationCount();

                    expect(readMigrationFiles).toHaveBeenCalledExactlyOnceWith({
                        migrationsFolder: '/app/migrations',
                    });
                    expect(count).toBe(2);
                });
            });
        });

        describe('GIVEN older migrations were applied', () => {
            describe('WHEN counting pending migrations', () => {
                it('THEN counts only the newer ones', () => {
                    dao.lastAppliedAt.mockReturnValue(100);

                    const count = migrator.pendingMigrationCount();

                    expect(count).toBe(1);
                });
            });
        });

        describe('GIVEN the newest migration was applied', () => {
            describe('WHEN counting pending migrations', () => {
                it('THEN counts none', () => {
                    dao.lastAppliedAt.mockReturnValue(200);

                    const count = migrator.pendingMigrationCount();

                    expect(count).toBe(0);
                });
            });
        });
    });
});
