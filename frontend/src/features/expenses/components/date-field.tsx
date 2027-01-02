import { Input } from '#components/ui/input.tsx';
import { fullDate, today } from '#lib/date.ts';
import { Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface DateFieldProps {
    value: string;
    onChange: (date: string) => void;
}

/**
 * Shows the date in the app's language over the device's own date input, which is invisible and
 * only there to open its picker.
 */
export function DateField({ value, onChange }: DateFieldProps) {
    const { t, i18n } = useTranslation();

    return (
        <div className="relative">
            <Input
                type="date"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onClick={(event) => event.currentTarget.showPicker()}
                className="peer absolute inset-0 opacity-0"
            />
            <div
                aria-hidden
                className="pointer-events-none relative flex h-12 items-center justify-between gap-2 rounded-xl border border-input bg-background px-3.5 peer-focus-visible:border-ring peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 peer-aria-invalid:border-destructive"
            >
                <span className="truncate">
                    {value ? fullDate(value, today(), i18n.language) : t('expenses.chooseDate')}
                </span>
                <Calendar className="size-4 shrink-0 text-muted-foreground" />
            </div>
        </div>
    );
}
