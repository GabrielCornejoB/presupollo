import { UNGROUPED_ID } from '#domain/models/category-group.model.ts';

import type { categoryGroup } from '../schema/category-group.table.ts';

export const ungroupedSeed: typeof categoryGroup.$inferInsert = {
    id: UNGROUPED_ID,
    name: 'Ungrouped',
    nameKey: 'ungrouped',
    color: 'gray',
    isSystem: true,
};
