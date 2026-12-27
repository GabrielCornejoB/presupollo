import { sql } from 'drizzle-orm';
import { check, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import type { GroupColor } from '#domain/models/category-group.model.ts';

import { syncColumns } from './columns.ts';

export const categoryGroup = sqliteTable(
    'category_group',
    {
        ...syncColumns,
        name: text('name').notNull(),
        nameKey: text('name_key').notNull(),
        color: text('color').$type<GroupColor>().notNull(),
        isSystem: integer('is_system', { mode: 'boolean' }).notNull().default(false),
    },
    (table) => [
        uniqueIndex('category_group_name_key_live')
            .on(table.nameKey)
            .where(sql`${table.deletedAt} is null`),
        check(
            'category_group_system_not_deleted',
            sql`${table.isSystem} = 0 or ${table.deletedAt} is null`,
        ),
    ],
);
