import type { components } from '#api/schema.d.ts';
import type { SelectableIcon } from '#lib/category-icons.ts';
import type { SelectableColor } from '#lib/group-colors.ts';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

export type EditableCategory = Category & { icon: SelectableIcon };
export type EditableGroup = CategoryGroup & { color: SelectableColor };

// CAT-1c, CAT-3a: built-in records can't be edited, and only they have this icon and color
export function isEditableCategory(category: Category): category is EditableCategory {
    return !category.isSystem && category.icon !== 'circle_question_mark';
}

export function isEditableGroup(group: CategoryGroup): group is EditableGroup {
    return !group.isSystem && group.color !== 'gray';
}
