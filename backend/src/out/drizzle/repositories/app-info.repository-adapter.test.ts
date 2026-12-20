import { beforeEach, describe, expect, it, vi } from 'vitest';

import { APP_INFO_ID } from '../seeds/app-info.seed.ts';
import { AppInfoRepositoryAdapter } from './app-info.repository-adapter.ts';

describe('AppInfoRepositoryAdapter', () => {
    let db: any;
    let dao: any;
    let mapper: any;
    let adapter: AppInfoRepositoryAdapter;

    beforeEach(() => {
        db = {};
        dao = { findById: vi.fn() };
        mapper = { toDomain: vi.fn() };
        adapter = new AppInfoRepositoryAdapter(db, dao, mapper);
    });

    describe('find', () => {
        describe('GIVEN the built-in app info row exists', () => {
            describe('WHEN finding it', () => {
                it('THEN reads it by its seeded id AND returns it mapped to the domain', async () => {
                    const entity = { id: APP_INFO_ID, name: 'Presupollo' };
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
