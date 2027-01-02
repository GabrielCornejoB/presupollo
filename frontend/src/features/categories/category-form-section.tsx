import { fieldErrors } from '#api/api-result.ts';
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
import { selectableIcons } from '#lib/category-icons.ts';
import type { SelectableIcon } from '#lib/category-icons.ts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { IconPicker } from './components/icon-picker.tsx';
import { useSaveCategory } from './hooks/use-save-category.ts';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

interface CategoryFormSectionProps {
    category?: Category | undefined;
    groups: CategoryGroup[];
    onDelete: (category: Category) => void;
    onClosed: () => void;
}

export function CategoryFormSection({
    category,
    groups,
    onDelete,
    onClosed,
}: CategoryFormSectionProps) {
    const { t } = useTranslation();
    const save = useSaveCategory(category);
    const [isOpen, setIsOpen] = useState(true);
    const [name, setName] = useState(category?.name ?? '');
    const [isNameMissing, setIsNameMissing] = useState(false);
    const [icon, setIcon] = useState<SelectableIcon>(
        () => selectableIcons.find((option) => option === category?.icon) ?? 'tag',
    );
    const [groupId, setGroupId] = useState(
        category?.groupId ?? groups.find(({ isSystem }) => isSystem)?.id ?? '',
    );

    const group = groups.find(({ id }) => id === groupId);

    const errors = fieldErrors(save.error);
    const nameError = isNameMissing ? t('categories.nameRequired') : errors['name'];

    function submit() {
        const values = { name: name.trim(), icon, groupId };
        setIsNameMissing(!values.name);
        if (values.name) save.mutate(values, { onSuccess: () => setIsOpen(false) });
        else save.reset();
    }

    return (
        <FormDialog
            title={t(category ? 'categories.editCategory' : 'categories.newCategory')}
            open={isOpen}
            error={save.error}
            isSaving={save.isPending}
            deleteAction={
                category && {
                    label: t('categories.deleteCategory'),
                    onClick: () => onDelete(category),
                }
            }
            onSubmit={submit}
            onClose={() => setIsOpen(false)}
            onClosed={onClosed}
        >
            <div className="flex gap-4">
                <IconPicker
                    value={icon}
                    color={group?.color ?? 'gray'}
                    error={errors['icon']}
                    onChange={setIcon}
                />
                <FormField label={t('categories.name')} error={nameError}>
                    <Input
                        value={name}
                        autoComplete="off"
                        onChange={(event) => setName(event.target.value)}
                    />
                </FormField>
            </div>
            <FormField label={t('categories.group')} error={errors['groupId']}>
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
