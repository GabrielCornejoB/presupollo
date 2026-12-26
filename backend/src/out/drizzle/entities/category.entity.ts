import type { category } from '../schema/category.table.ts';

export type CategoryEntity = typeof category.$inferSelect;
