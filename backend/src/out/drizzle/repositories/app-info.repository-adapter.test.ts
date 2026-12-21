import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { AppInfoDrizzleDao } from '../daos/app-info.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import type { AppInfoEntity } from '../entities/app-info.entity.ts';
import type { AppInfoDrizzleMapper } from '../mappers/app-info.drizzle-mapper.ts';
import { APP_INFO_ID } from '../seeds/app-info.seed.ts';
import { AppInfoRepositoryAdapter } from './app-info.repository-adapter.ts';

describe('AppInfoRepositoryAdapter', () => {
    let db: Database;
    let dao: Mocked<AppInfoDrizzleDao>;
    let mapper: Mocked<AppInfoDrizzleMapper>;
    let adapter: AppInfoRepositoryAdapter;

    beforeEach(() => {
        db = {} as any;
        dao = { findById: vi.fn() } as any;
        mapper = { toDomain: vi.fn() };
        adapter = new AppInfoRepositoryAdapter(db, dao, mapper);
    });

    describe('find', () => {
        describe('GIVEN the built-in app info row exists', () => {
            describe('WHEN finding it', () => {
                it('THEN reads it by its seeded id AND returns it mapped to the domain', async () => {
                    const entity: AppInfoEntity = { id: APP_INFO_ID, name: 'Presupollo' } as any;
                    dao.findById.mockReturnValue(entity);
                    mapper.toDomain.mockReturnValue({
                        id: APP_INFO_ID,
                        name: 'Presupollo',
                        appVersion: '0.0.0',
                    });

                    const appInfo = await adapter.find();

                    expect(dao.findById).toHaveBeenCalledExactlyOnceWith(db, APP_INFO_ID);
                    expect(mapper.toDomain).toHaveBeenCalledExactlyOnceWith(entity);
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
