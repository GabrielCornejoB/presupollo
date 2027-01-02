import { beforeEach, describe, expect, it } from 'vitest';

import type { TransactionEntity } from '#out/drizzle/entities/transaction.entity.ts';
import { TransactionDrizzleMapper } from '#out/drizzle/mappers/transaction.mapper.ts';

describe('TransactionDrizzleMapper', () => {
    let mapper: TransactionDrizzleMapper;

    beforeEach(() => {
        mapper = new TransactionDrizzleMapper();
    });

    describe('toDomain', () => {
        describe('GIVEN a row', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns the model, with the amount and currency as money', () => {
                    const entity: TransactionEntity = {
                        id: 't1',
                        date: '2026-12-26',
                        amountMinor: 500000,
                        currency: 'COP',
                        categoryId: 'c1',
                        paymentMethodId: 'p1',
                        description: null,
                        createdAt: '2026-12-26T10:00:00.000Z',
                        updatedAt: '2026-12-26T10:00:00.000Z',
                        deletedAt: null,
                        version: 1,
                    };

                    const model = mapper.toDomain(entity);

                    expect(model).toStrictEqual({
                        id: 't1',
                        date: '2026-12-26',
                        amount: { amountMinor: 500000, currency: 'COP' },
                        categoryId: 'c1',
                        paymentMethodId: 'p1',
                        description: null,
                        createdAt: '2026-12-26T10:00:00.000Z',
                        updatedAt: '2026-12-26T10:00:00.000Z',
                        version: 1,
                    });
                });
            });
        });
    });

    describe('toRow', () => {
        describe('GIVEN a new transaction', () => {
            describe('WHEN mapping it', () => {
                it('THEN splits its money into two columns', () => {
                    const data = {
                        date: '2026-12-26',
                        amount: { amountMinor: 500000, currency: 'COP' },
                        categoryId: 'c1',
                        paymentMethodId: 'p1',
                        description: null,
                    } as const;

                    const row = mapper.toRow(data);

                    expect(row).toStrictEqual({
                        date: '2026-12-26',
                        amountMinor: 500000,
                        currency: 'COP',
                        categoryId: 'c1',
                        paymentMethodId: 'p1',
                        description: null,
                    });
                });
            });
        });
    });

    describe('toRowChanges', () => {
        describe('GIVEN a new amount', () => {
            describe('WHEN mapping the changes', () => {
                it('THEN returns only the two money columns', () => {
                    const amount = { amountMinor: 700, currency: 'COP' } as const;

                    const changes = mapper.toRowChanges({ amount });

                    expect(changes).toStrictEqual({ amountMinor: 700, currency: 'COP' });
                });
            });
        });

        describe('GIVEN no new amount', () => {
            describe('WHEN mapping the changes', () => {
                it('THEN leaves the money columns out', () => {
                    const changes = mapper.toRowChanges({ date: '2026-12-26' });

                    expect(changes).toStrictEqual({ date: '2026-12-26' });
                });
            });
        });
    });
});
