import type { components } from '#api/schema.d.ts';
import {
    createBody,
    missingFields,
    updateBody,
    type ExpenseValues,
} from '#features/expenses/expense-values.ts';
import { beforeEach, describe, expect, it } from 'vitest';

type Transaction = components['schemas']['Transaction'];

const values: ExpenseValues = {
    amount: '90000',
    categoryId: 'c1',
    date: '2026-12-20',
    description: 'Gas',
};

describe('missingFields', () => {
    describe('GIVEN a zero amount AND no category AND no date', () => {
        describe('WHEN checking the values', () => {
            it('THEN reports the three fields', () => {
                const empty = { amount: '0', categoryId: '', date: '', description: '' };

                const missing = missingFields(empty);

                expect(missing).toEqual({ amount: true, categoryId: true, date: true });
            });
        });
    });
});

describe('createBody', () => {
    describe('GIVEN a blank description', () => {
        describe('WHEN building the body', () => {
            it('THEN sends minor units and the account AND leaves the description out', () => {
                const blank = { ...values, description: '  ' };

                const body = createBody(blank, 'a1');

                expect(body).toStrictEqual({
                    amount: { amountMinor: 9000000, currency: 'COP' },
                    categoryId: 'c1',
                    date: '2026-12-20',
                    paymentMethodId: 'a1',
                });
            });
        });
    });
});

describe('updateBody', () => {
    let expense: Transaction;

    beforeEach(() => {
        expense = {
            amount: { amountMinor: 9000000, currency: 'COP' },
            categoryId: 'c1',
            date: '2026-12-20',
            description: 'Gas',
        } as any;
    });

    describe('GIVEN nothing changed', () => {
        describe('WHEN building the body', () => {
            it('THEN returns null', () => {
                const unchanged = values;

                const body = updateBody(expense, unchanged);

                expect(body).toBeNull();
            });
        });
    });

    describe('GIVEN a new amount AND a cleared description', () => {
        describe('WHEN building the body', () => {
            it('THEN holds only those, with the description as null', () => {
                const edited = { ...values, amount: '95000', description: '' };

                const body = updateBody(expense, edited);

                expect(body).toStrictEqual({
                    amount: { amountMinor: 9500000, currency: 'COP' },
                    description: null,
                });
            });
        });
    });
});
