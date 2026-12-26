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
import type { SelectableIcon } from '#lib/category-icons.ts';
import { changedFields } from '#lib/changed-fields.ts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { IconPicker } from './components/icon-picker.tsx';
import type { EditableCategory } from './editable.ts';
import { useCategoryMutations } from './use-category-mutations.ts';

type CategoryGroup = components['schemas']['CategoryGroup'];

interface CategoryFormSectionProps {
    category?: EditableCategory | undefined;
    groups: CategoryGroup[];
    onClosed: () => void;
}

export function CategoryFormSection({ category, groups, onClosed }: CategoryFormSectionProps) {
    const { t } = useTranslation();
    const { create, update } = useCategoryMutations();
    const { error, isPending, reset } = category ? update : create;

    const [isOpen, setIsOpen] = useState(true);
    const [name, setName] = useState(category?.name ?? '');
    const [icon, setIcon] = useState<SelectableIcon>(category?.icon ?? 'tag');
    const [groupId, setGroupId] = useState(
        category?.groupId ?? groups.find(({ isSystem }) => isSystem)?.id ?? '',
    );
    const [isNameMissing, setIsNameMissing] = useState(false);

    const group = groups.find(({ id }) => id === groupId);
    const apiErrors = fieldErrors(error);
    const close = () => setIsOpen(false);

    function submit() {
        const values = { name: name.trim(), icon, groupId };
        setIsNameMissing(values.name === '');
        if (values.name === '') {
            reset();
            return;
        }
        if (!category) {
            create.mutate(values, { onSuccess: close });
            return;
        }
        const changes = changedFields(category, values);
        if (changes) update.mutate({ id: category.id, changes }, { onSuccess: close });
        else close();
    }

    return (
        <FormDialog
            title={t(category ? 'categories.editCategory' : 'categories.newCategory')}
            open={isOpen}
            error={error}
            isSaving={isPending}
            onSubmit={submit}
            onClose={close}
            onClosed={onClosed}
        >
            <div className="flex gap-4">
                <IconPicker value={icon} color={group?.color ?? 'gray'} onChange={setIcon} />
                <FormField
                    label={t('categories.name')}
                    error={isNameMissing ? t('categories.nameRequired') : apiErrors['name']}
                >
                    <Input
                        value={name}
                        autoComplete="off"
                        onChange={(event) => setName(event.target.value)}
                    />
                </FormField>
            </div>
            <FormField label={t('categories.group')} error={apiErrors['groupId']}>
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
