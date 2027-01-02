import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { colorClasses, selectableColors } from '#lib/group-colors.ts';
import type { SelectableColor } from '#lib/group-colors.ts';
import { cn } from '#lib/utils.ts';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ColorPickerProps {
    value: SelectableColor;
    onChange: (color: SelectableColor) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
    const { t } = useTranslation();

    return (
        <RadioGroup
            value={value}
            onValueChange={onChange}
            className="grid grid-cols-5 justify-items-center gap-3 pt-1"
        >
            {selectableColors.map((color) => (
                <Radio.Root
                    key={color}
                    value={color}
                    aria-label={t(`colors.${color}`)}
                    className={cn(
                        'flex size-11 cursor-pointer items-center justify-center rounded-full text-neutral-950 ring-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring data-checked:ring-2 data-checked:ring-neutral-950 data-checked:focus-visible:ring-ring',
                        colorClasses[color],
                    )}
                >
                    <Radio.Indicator>
                        <Check className="size-5" aria-hidden />
                    </Radio.Indicator>
                </Radio.Root>
            ))}
        </RadioGroup>
    );
}
