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
            beforeEach(() => {
                dao.lastAppliedAt.mockReturnValue(null);
            });

            describe('WHEN counting pending migrations', () => {
                it('THEN counts every committed migration', () => {
                    const count = migrator.pendingMigrationCount();

                    expect(count).toBe(2);
                });

                it('THEN reads the committed migrations from the migrations folder', () => {
                    migrator.pendingMigrationCount();

                    expect(readMigrationFiles).toHaveBeenCalledExactlyOnceWith({
                        migrationsFolder: '/app/migrations',
                    });
                });
            });
        });

        describe('GIVEN older migrations were applied', () => {
            beforeEach(() => {
                dao.lastAppliedAt.mockReturnValue(100);
            });

            describe('WHEN counting pending migrations', () => {
                it('THEN counts only the newer ones', () => {
                    const count = migrator.pendingMigrationCount();

                    expect(count).toBe(1);
                });
            });
        });

        describe('GIVEN the newest migration was applied', () => {
            beforeEach(() => {
                dao.lastAppliedAt.mockReturnValue(200);
            });

            describe('WHEN counting pending migrations', () => {
                it('THEN counts none', () => {
                    const count = migrator.pendingMigrationCount();

                    expect(count).toBe(0);
                });
            });
        });
    });
});
