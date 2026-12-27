import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

import type { CategoryIcon } from '#domain/models/category.model.ts';

import { categoryGroup } from './category-group.table.ts';
import { syncColumns } from './columns.ts';

export const category = sqliteTable(
    'category',
    {
        ...syncColumns,
        groupId: text('group_id')
            .notNull()
            .references(() => categoryGroup.id),
        name: text('name').notNull(),
        nameKey: text('name_key').notNull(),
        icon: text('icon').$type<CategoryIcon>().notNull(),
        isSystem: integer('is_system', { mode: 'boolean' }).notNull().default(false),
    },
    (table) => [
        uniqueIndex('category_name_key_live')
            .on(table.nameKey)
            .where(sql`${table.deletedAt} is null`),
        index('category_group_id').on(table.groupId),
        check(
            'category_system_not_deleted',
            sql`${table.isSystem} = 0 or ${table.deletedAt} is null`,
        ),
    ],
);
