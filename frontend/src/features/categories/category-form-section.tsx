import type { components } from '#api/schema.d.ts';
import { FormDialog } from '#components/form-dialog.tsx';
import { FormField } from '#components/form-field.tsx';
import { GroupDot } from '#components/group-dot.tsx';
import { Input } from '#components/ui/input.tsx';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '#components/ui/select.tsx';
import type { SelectableIcon } from '#lib/category-icons.ts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { IconPicker } from './components/icon-picker.tsx';
import { useCategoryMutations } from './use-category-mutations.ts';
import { useRecordForm } from './use-record-form.ts';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

export type EditableCategory = Category & { icon: SelectableIcon };

/** Only the built-in category has this icon, so the check narrows the type to the selectable ones. */
export function isEditableCategory(category: Category): category is EditableCategory {
    return !category.isSystem && category.icon !== 'circle_question_mark';
}

interface CategoryFormSectionProps {
    category?: EditableCategory | undefined;
    groups: CategoryGroup[];
    onClosed: () => void;
}

export function CategoryFormSection({ category, groups, onClosed }: CategoryFormSectionProps) {
    const { t } = useTranslation();
    const { create, update } = useCategoryMutations();
    const form = useRecordForm<{ icon: SelectableIcon; groupId: string }>({
        record: category,
        create,
        update,
    });
    const [icon, setIcon] = useState<SelectableIcon>(category?.icon ?? 'tag');
    const [groupId, setGroupId] = useState(
        category?.groupId ?? groups.find(({ isSystem }) => isSystem)?.id ?? '',
    );

    const group = groups.find(({ id }) => id === groupId);

    return (
        <FormDialog
            title={t(category ? 'categories.editCategory' : 'categories.newCategory')}
            open={form.isOpen}
            error={form.error}
            isSaving={form.isSaving}
            onSubmit={() => form.submit({ icon, groupId })}
            onClose={form.close}
            onClosed={onClosed}
        >
            <div className="flex gap-4">
                <IconPicker value={icon} color={group?.color ?? 'gray'} onChange={setIcon} />
                <FormField label={t('categories.name')} error={form.errors['name']}>
                    <Input
                        value={form.name}
                        autoComplete="off"
                        onChange={(event) => form.setName(event.target.value)}
                    />
                </FormField>
            </div>
            <FormField label={t('categories.group')} error={form.errors['groupId']}>
                <Select value={groupId} onValueChange={(id) => id && setGroupId(id)}>
                    <SelectTrigger>
                        <SelectValue>
                            {group && (
                                <>
                                    <GroupDot color={group.color} />
                                    <span className="truncate">{group.name}</span>
                                </>
                            )}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                            {groups.map(({ id, name: groupName, color }) => (
                                <SelectItem key={id} value={id}>
                                    <GroupDot color={color} />
                                    {groupName}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </FormField>
        </FormDialog>
    );
}
