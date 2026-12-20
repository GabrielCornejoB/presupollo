import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { describe, expect, it } from 'vitest';

import { currencyCode, moneyMinor, syncColumns } from './columns.ts';
import { TableConventionChecker } from './table-convention-checker.ts';

describe('TableConventionChecker', () => {
    const checker = new TableConventionChecker();

    it('accepts a table with the sync columns and money from the helper', () => {
        const table = sqliteTable('payment', {
            ...syncColumns,
            amountMinor: moneyMinor('amount'),
            currency: currencyCode(),
            feeMinor: moneyMinor('fee'),
            feeCurrency: currencyCode('fee_currency'),
        });
        expect(checker.check(table)).toEqual([]);
    });

    it.each(['id', 'createdAt', 'updatedAt', 'deletedAt', 'version'] as const)(
        'rejects a table without the %s sync column',
        (key) => {
            const { [key]: _removed, ...columns } = syncColumns;
            const table = sqliteTable('thing', columns);
            expect(checker.check(table)).toEqual([
                expect.stringMatching(/^thing: missing sync column/),
            ]);
        },
    );

    it('rejects a non-text id and a nullable version', () => {
        const table = sqliteTable('thing', {
            ...syncColumns,
            id: integer('id').primaryKey(),
            version: integer('version'),
        });
        expect(checker.check(table)).toEqual([
            'thing: id must be not null text',
            'thing: version must be not null integer',
        ]);
    });

    it('rejects an id that is not the primary key', () => {
        const table = sqliteTable('thing', { ...syncColumns, id: text('id').notNull() });
        expect(checker.check(table)).toEqual(['thing: id must be the primary key']);
    });

    it('rejects money stored as a float', () => {
        const table = sqliteTable('thing', { ...syncColumns, rate: real('rate') });
        expect(checker.check(table)).toEqual([
            'thing: rate is real; money is an integer *_minor column',
        ]);
    });

    it('rejects a *_minor column that is not an integer', () => {
        const table = sqliteTable('thing', {
            ...syncColumns,
            amountMinor: text('amount_minor').notNull(),
            currency: text('currency').notNull(),
        });
        expect(checker.check(table)).toEqual(['thing: amount_minor must be an integer']);
    });

    it('rejects a *_minor column without a currency column', () => {
        const table = sqliteTable('thing', {
            ...syncColumns,
            amountMinor: integer('amount_minor').notNull(),
        });
        expect(checker.check(table)).toEqual([
            'thing: amount_minor has no text currency or amount_currency column',
        ]);
    });

    it('rejects a money-like column not named *_minor', () => {
        const table = sqliteTable('thing', {
            ...syncColumns,
            amount: integer('amount').notNull(),
            currency: text('currency').notNull(),
        });
        expect(checker.check(table)).toEqual([
            'thing: amount looks like money; name it *_minor with a currency column',
        ]);
    });
});
