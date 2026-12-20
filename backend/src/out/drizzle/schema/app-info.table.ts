import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { syncColumns } from './columns.ts';

export const appInfo = sqliteTable('app_info', {
    ...syncColumns,
    name: text('name').notNull(),
    appVersion: text('app_version').notNull(),
});
