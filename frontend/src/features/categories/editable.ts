import type { components } from '#api/schema.d.ts';
import type { SelectableIcon } from '#lib/category-icons.ts';
import type { SelectableColor } from '#lib/group-colors.ts';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

export type EditableCategory = Category & { icon: SelectableIcon };
export type EditableGroup = CategoryGroup & { color: SelectableColor };

/** Only the built-in category has this icon, so the check narrows the type to the selectable ones. */
export function isEditableCategory(category: Category): category is EditableCategory {
    return !category.isSystem && category.icon !== 'circle_question_mark';
}

/** Only the built-in group is gray, so the check narrows the type to the selectable colors. */
export function isEditableGroup(group: CategoryGroup): group is EditableGroup {
    return !group.isSystem && group.color !== 'gray';
}
