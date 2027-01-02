import { Field } from '@base-ui/react/field';
import type { ReactNode } from 'react';

interface FormFieldProps {
    label: string;
    error?: string | undefined;
    children: ReactNode;
}

export function FormField({ label, error, children }: FormFieldProps) {
    return (
        <Field.Root invalid={error !== undefined} className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Field.Label className="text-sm font-medium">{label}</Field.Label>
            {children}
            <Field.Error match={error !== undefined} className="text-sm text-destructive">
                {error}
            </Field.Error>
        </Field.Root>
    );
}
