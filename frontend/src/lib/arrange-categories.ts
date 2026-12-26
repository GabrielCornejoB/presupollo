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

// Built-in records come back with their translated name, so `name` is always the one to show (CAT-1c, CAT-3a)
export function arrangeCategories(
    groups: CategoryGroup[],
    categories: Category[],
    builtInNames: BuiltInNames,
    language: string,
): GroupWithCategories[] {
    const { compare } = new Intl.Collator(language);
    const shownCategories = categories
        .map((category) =>
            category.isSystem ? { ...category, name: builtInNames.uncategorized } : category,
        )
        .toSorted((a, b) => compare(a.name, b.name));

    return groups
        .map((group) => (group.isSystem ? { ...group, name: builtInNames.ungrouped } : group))
        .toSorted((a, b) => Number(a.isSystem) - Number(b.isSystem) || compare(a.name, b.name))
        .map((group) => ({
            group,
            categories: shownCategories.filter(({ groupId }) => groupId === group.id),
        }));
}
