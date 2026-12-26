import type { category } from '../schema/category.table.ts';
import { UNGROUPED_ID } from './category-group.seed.ts';

export const UNCATEGORIZED_ID = '01a2b47e-6b3a-74f2-9980-72753424cb2d';

// CAT-1c: the built-in category.
export const uncategorizedSeed: typeof category.$inferInsert = {
    id: UNCATEGORIZED_ID,
    groupId: UNGROUPED_ID,
    name: 'Uncategorized',
    nameKey: 'uncategorized',
    icon: 'circle_question_mark',
    isSystem: true,
};
