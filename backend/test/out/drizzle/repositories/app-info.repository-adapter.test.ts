import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { AppInfoDrizzleDao } from '#out/drizzle/daos/app-info.drizzle-dao.ts';
import type { Database } from '#out/drizzle/database/database.ts';
import type { AppInfoEntity } from '#out/drizzle/entities/app-info.entity.ts';
import { AppInfoRepositoryAdapter } from '#out/drizzle/repositories/app-info.repository-adapter.ts';
import { APP_INFO_ID } from '#out/drizzle/seeds/app-info.seed.ts';

describe('AppInfoRepositoryAdapter', () => {
    let db: Database;
    let dao: Mocked<AppInfoDrizzleDao>;
    let adapter: AppInfoRepositoryAdapter;

    beforeEach(() => {
        db = {} as any;
        dao = { findById: vi.fn() } as any;
        adapter = new AppInfoRepositoryAdapter(db, dao);
    });

    describe('find', () => {
        describe('GIVEN the built-in app info row exists', () => {
            describe('WHEN finding it', () => {
                it('THEN reads it by its seeded id AND returns it without the sync columns', async () => {
                    const entity: AppInfoEntity = {
                        id: APP_INFO_ID,
                        name: 'Presupollo',
                        appVersion: '0.0.0',
                        createdAt: '2026-12-20T10:00:00.000Z',
                        updatedAt: '2026-12-20T10:00:00.000Z',
                        deletedAt: null,
                        version: 1,
                    };
                    dao.findById.mockReturnValue(entity);

                    const appInfo = await adapter.find();

                    expect(dao.findById).toHaveBeenCalledExactlyOnceWith(db, APP_INFO_ID);
                    expect(appInfo).toEqual({
                        id: APP_INFO_ID,
                        name: 'Presupollo',
                        appVersion: '0.0.0',
                    });
                });
            });
        });

        describe('GIVEN the row is missing', () => {
            describe('WHEN finding it', () => {
                it('THEN returns null', async () => {
                    dao.findById.mockReturnValue(undefined);

                    const appInfo = await adapter.find();

                    expect(appInfo).toBeNull();
                });
            });
        });

        describe('GIVEN the query fails', () => {
            describe('WHEN finding it', () => {
                it('THEN rejects with that error', async () => {
                    dao.findById.mockImplementation(() => {
                        throw new Error('disk I/O error');
                    });

                    const act = adapter.find();

                    await expect(act).rejects.toThrow('disk I/O error');
                });
            });
        });
    });
});
