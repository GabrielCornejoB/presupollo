import { sql } from 'drizzle-orm';
import { sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { syncColumns } from './columns.ts';

export const paymentMethod = sqliteTable(
    'payment_method',
    {
        ...syncColumns,
        name: text('name').notNull(),
        nameKey: text('name_key').notNull(),
    },
    (table) => [
        uniqueIndex('payment_method_name_key_live')
            .on(table.nameKey)
            .where(sql`${table.deletedAt} is null`),
    ],
);
