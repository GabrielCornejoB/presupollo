import { sql } from 'drizzle-orm';
import { check, index, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { Currency } from '#domain/models/transaction.model.ts';

import { category } from './category.table.ts';
import { currencyCode, moneyMinor, syncColumns } from './columns.ts';
import { paymentMethod } from './payment-method.table.ts';

export const transaction = sqliteTable(
    'transaction',
    {
        ...syncColumns,
        date: text('date').notNull(),
        amountMinor: moneyMinor('amount'),
        currency: currencyCode().$type<Currency>(),
        categoryId: text('category_id')
            .notNull()
            .references(() => category.id),
        paymentMethodId: text('payment_method_id')
            .notNull()
            .references(() => paymentMethod.id),
        description: text('description'),
    },
    (table) => [
        index('transaction_date_id_live')
            .on(table.date, table.id)
            .where(sql`${table.deletedAt} is null`),
        index('transaction_category_id_date_id_live')
            .on(table.categoryId, table.date, table.id)
            .where(sql`${table.deletedAt} is null`),
        check(
            'transaction_amount_positive_integer',
            sql`typeof(${table.amountMinor}) = 'integer' and ${table.amountMinor} > 0`,
        ),
    ],
);
