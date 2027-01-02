import { beforeEach, describe, expect, it } from 'vitest';

import type { Transaction } from '#domain/models/transaction.model.ts';
import { ValidationError } from '#in/http/errors/validation.error.ts';
import { TransactionHttpMapper } from '#in/http/mappers/transaction.mapper.ts';

describe('TransactionHttpMapper', () => {
    let mapper: TransactionHttpMapper;
    let transaction: Transaction;

    beforeEach(() => {
        mapper = new TransactionHttpMapper();
        transaction = {
            id: 't1',
            date: '2026-12-26',
            amount: { amountMinor: 500000, currency: 'COP' },
            categoryId: 'c1',
            paymentMethodId: 'p1',
            description: null,
            createdAt: '2026-12-26T10:00:00.000Z',
            updatedAt: '2026-12-26T10:00:00.000Z',
            version: 1,
        };
    });

    describe('toFilters', () => {
        describe('GIVEN every filter', () => {
            describe('WHEN mapping the query', () => {
                it('THEN returns them, with the ids as lists', () => {
                    const query = {
                        dateFrom: '2026-12-01',
                        dateTo: '2026-12-31',
                        categoryId: ['c1'],
                        groupId: ['g1', 'g2'],
                    };

                    const filters = mapper.toFilters(query);

                    expect(filters).toEqual({
                        dateFrom: '2026-12-01',
                        dateTo: '2026-12-31',
                        categoryIds: ['c1'],
                        groupIds: ['g1', 'g2'],
                    });
                });
            });
        });
    });

    describe('toPageRequest', () => {
        describe('GIVEN no page size AND no token', () => {
            describe('WHEN mapping the query', () => {
                it('THEN asks for the first 50', () => {
                    const page = mapper.toPageRequest({});

                    expect(page).toEqual({ size: 50 });
                });
            });
        });

        describe('GIVEN a page size AND the token of a previous page', () => {
            describe('WHEN mapping the query', () => {
                it('THEN asks for that many after the position in the token', () => {
                    const position = { date: '2026-12-26', id: 't1' };
                    const { nextPage } = mapper.toPageResponse({ items: [], next: position });

                    const page = mapper.toPageRequest({ pageSize: 10, page: nextPage! });

                    expect(page).toEqual({ size: 10, after: position });
                });
            });
        });

        describe('GIVEN a token the server did not write', () => {
            describe('WHEN mapping the query', () => {
                it('THEN throws a validation error on page', () => {
                    const page = Buffer.from('{"date":1}').toString('base64url');

                    const act = () => mapper.toPageRequest({ page });

                    expect(act).toThrow(
                        expect.objectContaining({
                            violations: [{ parameter: 'page', rule: 'invalid' }],
                        }) as ValidationError,
                    );
                });
            });
        });
    });

    describe('toPageResponse', () => {
        describe('GIVEN the last page', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns its items AND a null next page', () => {
                    const response = mapper.toPageResponse({ items: [transaction], next: null });

                    expect(response).toEqual({ items: [transaction], nextPage: null });
                });
            });
        });
    });
});
