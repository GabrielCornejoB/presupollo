import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { DrizzleMigrator } from '#out/drizzle/database/drizzle-migrator.ts';
import { MigrationRepositoryAdapter } from '#out/drizzle/repositories/migration.repository-adapter.ts';

describe('MigrationRepositoryAdapter', () => {
    let migrator: Mocked<DrizzleMigrator>;
    let adapter: MigrationRepositoryAdapter;

    beforeEach(() => {
        migrator = { pendingMigrationCount: vi.fn() } as any;
        adapter = new MigrationRepositoryAdapter(migrator);
    });

    describe('countPending', () => {
        describe('GIVEN the migrator counts pending migrations', () => {
            describe('WHEN counting them', () => {
                it('THEN returns its count', async () => {
                    migrator.pendingMigrationCount.mockReturnValue(3);

                    const count = await adapter.countPending();

                    expect(count).toBe(3);
                });
            });
        });

        describe('GIVEN the migrator fails', () => {
            describe('WHEN counting them', () => {
                it('THEN rejects with that error', async () => {
                    migrator.pendingMigrationCount.mockImplementation(() => {
                        throw new Error('SQLITE_CANTOPEN');
                    });

                    const act = adapter.countPending();

                    await expect(act).rejects.toThrow('SQLITE_CANTOPEN');
                });
            });
        });
    });
});
