import { UNGROUPED_ID } from '#domain/models/category-group.model.ts';
import { UNCATEGORIZED_ID } from '#domain/models/category.model.ts';

import type { category } from '../schema/category.table.ts';

export const uncategorizedSeed: typeof category.$inferInsert = {
    id: UNCATEGORIZED_ID,
    groupId: UNGROUPED_ID,
    name: 'Uncategorized',
    nameKey: 'uncategorized',
    icon: 'circle_question_mark',
    isSystem: true,
};
