import { fieldErrors } from '#api/api-result.ts';
import { changedFields } from '#lib/changed-fields.ts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Mutation<TVariables> {
    error: Error | null;
    isPending: boolean;
    reset: () => void;
    mutate: (variables: TVariables, options: { onSuccess: () => void }) => void;
}

type Named<TFields> = TFields & { name: string };

interface RecordFormOptions<TFields> {
    record: (Record<keyof Named<TFields>, unknown> & { id: string; name: string }) | undefined;
    create: Mutation<Named<TFields>>;
    update: Mutation<{ id: string; changes: Partial<Named<TFields>> }>;
}

/** What the category and group forms share. `TFields` are the fields each one has besides the name. */
export function useRecordForm<TFields extends object>({
    record,
    create,
    update,
}: RecordFormOptions<TFields>) {
    const { t } = useTranslation();
    const { error, isPending, reset } = record ? update : create;

    const [isOpen, setIsOpen] = useState(true);
    const [name, setName] = useState(record?.name ?? '');
    const [isNameMissing, setIsNameMissing] = useState(false);

    const errors = fieldErrors(error);
    if (isNameMissing) errors['name'] = t('categories.nameRequired');
    const close = () => setIsOpen(false);

    function submit(fields: TFields) {
        const values = { ...fields, name: name.trim() };
        setIsNameMissing(values.name === '');
        if (values.name === '') {
            reset();
            return;
        }
        if (!record) {
            create.mutate(values, { onSuccess: close });
            return;
        }
        const changes = changedFields<Named<TFields>>(record, values);
        if (changes) update.mutate({ id: record.id, changes }, { onSuccess: close });
        else close();
    }

    return { isOpen, isSaving: isPending, error, errors, name, setName, submit, close };
}
