import type { appInfo } from '../schema/app-info.table.ts';

export type AppInfoEntity = typeof appInfo.$inferSelect;
