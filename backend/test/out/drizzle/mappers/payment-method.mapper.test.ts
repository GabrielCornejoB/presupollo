import { beforeEach, describe, expect, it } from 'vitest';

import type { PaymentMethodEntity } from '#out/drizzle/entities/payment-method.entity.ts';
import { PaymentMethodDrizzleMapper } from '#out/drizzle/mappers/payment-method.mapper.ts';

describe('PaymentMethodDrizzleMapper', () => {
    let mapper: PaymentMethodDrizzleMapper;

    beforeEach(() => {
        mapper = new PaymentMethodDrizzleMapper();
    });

    describe('toDomain', () => {
        describe('GIVEN a row', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns the model without its internal columns', () => {
                    const entity: PaymentMethodEntity = {
                        id: 'p1',
                        name: 'Main account',
                        nameKey: 'main account',
                        createdAt: '2026-12-26T10:00:00.000Z',
                        updatedAt: '2026-12-26T10:00:00.000Z',
                        deletedAt: null,
                        version: 1,
                    };

                    const model = mapper.toDomain(entity);

                    expect(model).toStrictEqual({
                        id: 'p1',
                        name: 'Main account',
                        createdAt: '2026-12-26T10:00:00.000Z',
                        updatedAt: '2026-12-26T10:00:00.000Z',
                        version: 1,
                    });
                });
            });
        });
    });
});
