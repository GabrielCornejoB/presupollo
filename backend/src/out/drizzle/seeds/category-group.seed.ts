import type { categoryGroup } from '../schema/category-group.table.ts';

export const UNGROUPED_ID = '01a2b47e-6b38-719b-b38b-1600d249373f';

// CAT-3a: the built-in group.
export const ungroupedSeed: typeof categoryGroup.$inferInsert = {
    id: UNGROUPED_ID,
    name: 'Ungrouped',
    nameKey: 'ungrouped',
    color: 'gray',
    isSystem: true,
};
