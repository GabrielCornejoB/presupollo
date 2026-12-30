import type { components } from '#api/schema.d.ts';
import { FormDialog } from '#components/form-dialog.tsx';
import { FormField } from '#components/form-field.tsx';
import { Input } from '#components/ui/input.tsx';
import type { SelectableColor } from '#lib/group-colors.ts';
import { suggestedColor } from '#lib/suggested-color.ts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ColorPicker } from './components/color-picker.tsx';
import { useGroupMutations } from './use-group-mutations.ts';
import { useRecordForm } from './use-record-form.ts';

type CategoryGroup = components['schemas']['CategoryGroup'];

export type EditableGroup = CategoryGroup & { color: SelectableColor };

/** Only the built-in group is gray, so the check narrows the type to the selectable colors. */
export function isEditableGroup(group: CategoryGroup): group is EditableGroup {
    return !group.isSystem && group.color !== 'gray';
}

interface GroupFormSectionProps {
    group?: EditableGroup | undefined;
    groups: CategoryGroup[];
    onClosed: () => void;
}

export function GroupFormSection({ group, groups, onClosed }: GroupFormSectionProps) {
    const { t } = useTranslation();
    const { create, update } = useGroupMutations();
    const form = useRecordForm<{ color: SelectableColor }>({ record: group, create, update });
    const [color, setColor] = useState(() => group?.color ?? suggestedColor(groups));

    return (
        <FormDialog
            title={t(group ? 'categories.editGroup' : 'categories.newGroup')}
            open={form.isOpen}
            error={form.error}
            isSaving={form.isSaving}
            onSubmit={() => form.submit({ color })}
            onClose={form.close}
            onClosed={onClosed}
        >
            <FormField label={t('categories.name')} error={form.errors['name']}>
                <Input
                    value={form.name}
                    autoComplete="off"
                    onChange={(event) => form.setName(event.target.value)}
                />
            </FormField>
            <FormField label={t('categories.color')} error={form.errors['color']}>
                <ColorPicker value={color} onChange={setColor} />
            </FormField>
        </FormDialog>
    );
}
