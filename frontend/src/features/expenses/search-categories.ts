import type { components } from '#api/schema.d.ts';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

/** Ignores case and accents, so `cafe` finds "Café". */
function searchKey(text: string): string {
    return text
        .normalize('NFD')
        .replaceAll(/\p{Diacritic}/gu, '')
        .toLowerCase()
        .trim();
}

/** The categories whose name matches, under their groups. Groups left without any are dropped. */
export function searchCategories(groups: CategoryGroup[], categories: Category[], search: string) {
    const key = searchKey(search);
    const matches = categories.filter(({ name }) => searchKey(name).includes(key));
    return groups
        .map((group) => ({
            group,
            categories: matches.filter(({ groupId }) => groupId === group.id),
        }))
        .filter(({ categories: found }) => found.length > 0);
}
