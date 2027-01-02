import { Input } from '#components/ui/input.tsx';
import { caretAfter, groupDigits, toDigits } from '#lib/amount.ts';
import { useTranslation } from 'react-i18next';

interface AmountFieldProps {
    /** The digits of whole pesos. */
    value: string;
    onChange: (digits: string) => void;
}

/** Takes digits only and groups them while typing. */
export function AmountField({ value, onChange }: AmountFieldProps) {
    const { i18n } = useTranslation();

    function change(input: HTMLInputElement) {
        const typedBefore = input.value.slice(0, input.selectionStart ?? input.value.length);
        const digits = toDigits(input.value);
        input.value = groupDigits(digits, i18n.language);
        const caret = caretAfter(input.value, toDigits(typedBefore).length);
        input.setSelectionRange(caret, caret);
        onChange(digits);
    }

    return (
        <div className="flex h-17 items-center gap-1.5 rounded-[14px] border border-input px-4 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive">
            <span aria-hidden className="text-3xl font-medium text-neutral-500">
                $
            </span>
            <Input
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={groupDigits(value, i18n.language)}
                onChange={(event) => change(event.target)}
                className="h-full rounded-none border-0 px-0 text-[2rem] font-semibold tracking-tight tabular-nums focus-visible:ring-0 aria-invalid:ring-0 md:text-[2rem]"
            />
        </div>
    );
}
