import type { components } from '#api/schema.d.ts';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

export interface BuiltInNames {
    ungrouped: string;
    uncategorized: string;
}

export interface GroupWithCategories {
    group: CategoryGroup;
    categories: Category[];
}

/** Keeps the order of the lists. Built-in records come back with their translated name. */
export function arrangeCategories(
    groups: CategoryGroup[],
    categories: Category[],
    builtInNames: BuiltInNames,
): GroupWithCategories[] {
    const shownCategories = categories.map((category) =>
        category.isSystem ? { ...category, name: builtInNames.uncategorized } : category,
    );

    return groups.map((group) => ({
        group: group.isSystem ? { ...group, name: builtInNames.ungrouped } : group,
        categories: shownCategories.filter(({ groupId }) => groupId === group.id),
    }));
}
