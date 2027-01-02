import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { beforeEach, describe, expect, it } from 'vitest';

import { currencyCode, moneyMinor, syncColumns } from '#out/drizzle/schema/columns.ts';
import { TableConventionChecker } from '#out/drizzle/schema/table-convention-checker.ts';

describe('TableConventionChecker', () => {
    let checker: TableConventionChecker;

    beforeEach(() => {
        checker = new TableConventionChecker();
    });

    describe('check', () => {
        describe('GIVEN a table built with the sync and money helpers', () => {
            describe('WHEN checking it', () => {
                it('THEN reports nothing', () => {
                    const table = sqliteTable('payment', {
                        ...syncColumns,
                        amountMinor: moneyMinor('amount'),
                        currency: currencyCode(),
                    });

                    const violations = checker.check(table);

                    expect(violations).toEqual([]);
                });
            });
        });

        describe('GIVEN a table without one of the sync columns', () => {
            describe('WHEN checking it', () => {
                it('THEN reports the missing column', () => {
                    const { version: _version, ...columns } = syncColumns;
                    const table = sqliteTable('thing', columns);

                    const violations = checker.check(table);

                    expect(violations).toEqual(['thing: missing sync column version']);
                });
            });
        });

        describe('GIVEN a sync column with the wrong type', () => {
            describe('WHEN checking it', () => {
                it('THEN reports the expected type', () => {
                    const table = sqliteTable('thing', {
                        ...syncColumns,
                        id: integer('id').primaryKey(),
                    });

                    const violations = checker.check(table);

                    expect(violations).toEqual(['thing: id must be not null text']);
                });
            });
        });

        describe('GIVEN an id that is not the primary key', () => {
            describe('WHEN checking it', () => {
                it('THEN reports it', () => {
                    const table = sqliteTable('thing', {
                        ...syncColumns,
                        id: text('id').notNull(),
                    });

                    const violations = checker.check(table);

                    expect(violations).toEqual(['thing: id must be the primary key']);
                });
            });
        });

        describe('GIVEN a floating-point column', () => {
            describe('WHEN checking it', () => {
                it('THEN reports it as money that must be an integer', () => {
                    const table = sqliteTable('thing', { ...syncColumns, rate: real('rate') });

                    const violations = checker.check(table);

                    expect(violations).toEqual([
                        'thing: rate is real; money is an integer *_minor column',
                    ]);
                });
            });
        });

        describe('GIVEN a *_minor column that is not an integer', () => {
            describe('WHEN checking it', () => {
                it('THEN reports it', () => {
                    const table = sqliteTable('thing', {
                        ...syncColumns,
                        amountMinor: text('amount_minor').notNull(),
                        currency: currencyCode(),
                    });

                    const violations = checker.check(table);

                    expect(violations).toEqual(['thing: amount_minor must be an integer']);
                });
            });
        });

        describe('GIVEN a *_minor column without a currency column', () => {
            describe('WHEN checking it', () => {
                it('THEN reports the missing currency', () => {
                    const table = sqliteTable('thing', {
                        ...syncColumns,
                        amountMinor: moneyMinor('amount'),
                    });

                    const violations = checker.check(table);

                    expect(violations).toEqual([
                        'thing: amount_minor has no text currency or amount_currency column',
                    ]);
                });
            });
        });

        describe('GIVEN a *_minor column with its own <name>_currency column', () => {
            describe('WHEN checking it', () => {
                it('THEN reports nothing', () => {
                    const table = sqliteTable('thing', {
                        ...syncColumns,
                        feeMinor: moneyMinor('fee'),
                        feeCurrency: currencyCode('fee_currency'),
                    });

                    const violations = checker.check(table);

                    expect(violations).toEqual([]);
                });
            });
        });

        describe('GIVEN a column named like money but not *_minor', () => {
            describe('WHEN checking it', () => {
                it('THEN asks for the *_minor form', () => {
                    const table = sqliteTable('thing', {
                        ...syncColumns,
                        amount: integer('amount').notNull(),
                        currency: currencyCode(),
                    });

                    const violations = checker.check(table);

                    expect(violations).toEqual([
                        'thing: amount looks like money; name it *_minor with a currency column',
                    ]);
                });
            });
        });
    });
});
