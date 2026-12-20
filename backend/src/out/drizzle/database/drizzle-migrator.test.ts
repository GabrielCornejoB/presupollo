import { readMigrationFiles } from 'drizzle-orm/migrator';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DrizzleMigrator } from './drizzle-migrator.ts';

vi.mock('drizzle-orm/migrator');

const migrationAt = (folderMillis: number): any => ({ folderMillis });

describe('DrizzleMigrator', () => {
    let db: any;
    let dao: any;
    let migrator: DrizzleMigrator;

    beforeEach(() => {
        db = {};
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
