import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { PaymentMethodDrizzleDao } from '#out/drizzle/daos/payment-method.drizzle-dao.ts';
import type { Database } from '#out/drizzle/database/database.ts';
import type { PaymentMethodEntity } from '#out/drizzle/entities/payment-method.entity.ts';
import type { PaymentMethodDrizzleMapper } from '#out/drizzle/mappers/payment-method.mapper.ts';
import { PaymentMethodRepositoryAdapter } from '#out/drizzle/repositories/payment-method.repository-adapter.ts';

describe('PaymentMethodRepositoryAdapter', () => {
    let db: Database;
    let dao: Mocked<PaymentMethodDrizzleDao>;
    let mapper: Mocked<PaymentMethodDrizzleMapper>;
    let entity: PaymentMethodEntity;
    let adapter: PaymentMethodRepositoryAdapter;

    beforeEach(() => {
        db = {} as any;
        dao = { findAll: vi.fn(), findById: vi.fn() } as any;
        mapper = { toDomain: vi.fn() };
        mapper.toDomain.mockImplementation(({ id }) => ({ id: `model ${id}` }) as any);
        entity = { id: 'p1' } as any;
        adapter = new PaymentMethodRepositoryAdapter(db, dao, mapper);
    });

    describe('findAll', () => {
        describe('GIVEN some rows', () => {
            describe('WHEN finding all', () => {
                it('THEN returns every one of them mapped', async () => {
                    dao.findAll.mockReturnValue([entity]);

                    const models = await adapter.findAll();

                    expect(dao.findAll).toHaveBeenCalledExactlyOnceWith(db);
                    expect(models).toEqual([{ id: 'model p1' }]);
                });
            });
        });
    });

    describe('findById', () => {
        describe('GIVEN the row exists', () => {
            describe('WHEN finding it', () => {
                it('THEN returns it mapped', async () => {
                    dao.findById.mockReturnValue(entity);

                    const model = await adapter.findById('p1');

                    expect(dao.findById).toHaveBeenCalledExactlyOnceWith(db, 'p1');
                    expect(model).toEqual({ id: 'model p1' });
                });
            });
        });

        describe('GIVEN no row has that id', () => {
            describe('WHEN finding it', () => {
                it('THEN returns null', async () => {
                    const model = await adapter.findById('missing');

                    expect(model).toBeNull();
                });
            });
        });
    });
});
