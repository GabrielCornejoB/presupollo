import { fieldErrors } from '#api/api-result.ts';
import type { components } from '#api/schema.d.ts';
import { FormDialog } from '#components/form-dialog.tsx';
import { FormField } from '#components/form-field.tsx';
import { Input } from '#components/ui/input.tsx';
import { selectableColors } from '#lib/group-colors.ts';
import { suggestedColor } from '#lib/suggested-color.ts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ColorPicker } from './components/color-picker.tsx';
import { useSaveGroup } from './hooks/use-save-group.ts';

type CategoryGroup = components['schemas']['CategoryGroup'];

interface GroupFormSectionProps {
    group?: CategoryGroup | undefined;
    groups: CategoryGroup[];
    onDelete: (group: CategoryGroup) => void;
    onClosed: () => void;
}

export function GroupFormSection({ group, groups, onDelete, onClosed }: GroupFormSectionProps) {
    const { t } = useTranslation();
    const save = useSaveGroup(group);
    const [isOpen, setIsOpen] = useState(true);
    const [name, setName] = useState(group?.name ?? '');
    const [isNameMissing, setIsNameMissing] = useState(false);
    const [color, setColor] = useState(
        () => selectableColors.find((option) => option === group?.color) ?? suggestedColor(groups),
    );

    const errors = fieldErrors(save.error);
    const nameError = isNameMissing ? t('categories.nameRequired') : errors['name'];

    function submit() {
        const values = { name: name.trim(), color };
        setIsNameMissing(!values.name);
        if (values.name) save.mutate(values, { onSuccess: () => setIsOpen(false) });
        else save.reset();
    }

    return (
        <FormDialog
            title={t(group ? 'categories.editGroup' : 'categories.newGroup')}
            open={isOpen}
            error={save.error}
            isSaving={save.isPending}
            deleteAction={
                group && { label: t('categories.deleteGroup'), onClick: () => onDelete(group) }
            }
            onSubmit={submit}
            onClose={() => setIsOpen(false)}
            onClosed={onClosed}
        >
            <FormField label={t('categories.name')} error={nameError}>
                <Input
                    value={name}
                    autoComplete="off"
                    onChange={(event) => setName(event.target.value)}
                />
            </FormField>
            <FormField label={t('categories.color')} error={errors['color']}>
                <ColorPicker value={color} onChange={setColor} />
            </FormField>
        </FormDialog>
    );
}
