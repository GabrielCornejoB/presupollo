import { fieldErrors } from '#api/api-result.ts';
import type { components } from '#api/schema.d.ts';
import { FormDialog } from '#components/form-dialog.tsx';
import { FormField } from '#components/form-field.tsx';
import { Input } from '#components/ui/input.tsx';
import { changedFields } from '#lib/changed-fields.ts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ColorPicker } from './components/color-picker.tsx';
import type { EditableGroup } from './editable.ts';
import { suggestedColor } from './suggested-color.ts';
import { useGroupMutations } from './use-group-mutations.ts';

type CategoryGroup = components['schemas']['CategoryGroup'];

interface GroupFormSectionProps {
    group?: EditableGroup | undefined;
    groups: CategoryGroup[];
    onClosed: () => void;
}

export function GroupFormSection({ group, groups, onClosed }: GroupFormSectionProps) {
    const { t } = useTranslation();
    const { create, update } = useGroupMutations();
    const { error, isPending, reset } = group ? update : create;

    const [isOpen, setIsOpen] = useState(true);
    const [name, setName] = useState(group?.name ?? '');
    const [color, setColor] = useState(() => group?.color ?? suggestedColor(groups));
    const [isNameMissing, setIsNameMissing] = useState(false);

    const apiErrors = fieldErrors(error);
    const close = () => setIsOpen(false);

    function submit() {
        const values = { name: name.trim(), color };
        setIsNameMissing(values.name === '');
        if (values.name === '') {
            reset();
            return;
        }
        if (!group) {
            create.mutate(values, { onSuccess: close });
            return;
        }
        const changes = changedFields(group, values);
        if (changes) update.mutate({ id: group.id, changes }, { onSuccess: close });
        else close();
    }

    return (
        <FormDialog
            title={t(group ? 'categories.editGroup' : 'categories.newGroup')}
            open={isOpen}
            error={error}
            isSaving={isPending}
            onSubmit={submit}
            onClose={close}
            onClosed={onClosed}
        >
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
            <FormField label={t('categories.color')} error={apiErrors['color']}>
                <ColorPicker value={color} onChange={setColor} />
            </FormField>
        </FormDialog>
    );
}
