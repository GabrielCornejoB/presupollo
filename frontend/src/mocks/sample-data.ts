import type { components } from '#api/schema.d.ts';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

const createdAt = '2026-12-22T14:03:00.000Z';

function sampleId(number: number): string {
    return `01938a2e-7c4b-7000-8000-${String(number).padStart(12, '0')}`;
}

export function newRecord(id: string, now = createdAt) {
    return { id, isSystem: false, createdAt: now, updatedAt: now, version: 1 };
}

function group(
    number: number,
    name: string,
    color: CategoryGroup['color'],
    isSystem = false,
): CategoryGroup {
    return { ...newRecord(sampleId(number)), name, color, isSystem };
}

function category(
    number: number,
    groupNumber: number,
    name: string,
    icon: Category['icon'],
    isSystem = false,
): Category {
    return {
        ...newRecord(sampleId(number)),
        groupId: sampleId(groupNumber),
        name,
        icon,
        isSystem,
    };
}

export const builtInGroups = [group(1, 'Ungrouped', 'gray', true)];

export const builtInCategories = [category(101, 1, 'Uncategorized', 'circle_question_mark', true)];

export const sampleGroups = [
    ...builtInGroups,
    group(2, 'Home', 'orange'),
    group(3, 'Personal', 'cyan'),
    group(4, 'Fun & Hangouts', 'pink'),
    group(5, 'Travel', 'lime'),
];

export const sampleCategories = [
    ...builtInCategories,
    category(102, 2, 'Groceries', 'shopping_cart'),
    category(103, 2, 'Housing', 'house'),
    category(104, 2, 'Utilities', 'zap'),
    category(105, 3, 'Clothing', 'shirt'),
    category(106, 3, 'Personal care', 'scissors'),
    category(107, 3, 'Pharmacy', 'pill'),
    category(108, 3, 'Transport', 'bus'),
    category(109, 4, 'Going out', 'beer'),
    category(110, 4, 'Restaurants', 'utensils'),
];

/** How many expenses use each category, made up until expenses are mocked. The rest have none. */
export const expenseCounts = new Map([
    [sampleId(102), 42],
    [sampleId(103), 1],
    [sampleId(104), 6],
    [sampleId(105), 3],
    [sampleId(108), 17],
    [sampleId(109), 8],
    [sampleId(110), 12],
]);
