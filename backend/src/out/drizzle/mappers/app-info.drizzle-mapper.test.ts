import { beforeEach, describe, expect, it } from 'vitest';

import { AppInfoDrizzleMapper } from './app-info.drizzle-mapper.ts';

describe('AppInfoDrizzleMapper', () => {
    let mapper: AppInfoDrizzleMapper;

    beforeEach(() => {
        mapper = new AppInfoDrizzleMapper();
    });

    describe('toDomain', () => {
        describe('GIVEN an app info row', () => {
            describe('WHEN mapping it to the domain', () => {
                it('THEN keeps the id, name and app version AND drops the sync columns', () => {
                    const entity = {
                        id: 'a1',
                        name: 'Presupollo',
                        appVersion: '0.0.0',
                        createdAt: '2026-12-20T10:00:00.000Z',
                        updatedAt: '2026-12-20T10:00:00.000Z',
                        deletedAt: null,
                        version: 1,
                    };

                    const appInfo = mapper.toDomain(entity);

                    expect(appInfo).toEqual({ id: 'a1', name: 'Presupollo', appVersion: '0.0.0' });
                });
            });
        });
    });
});
