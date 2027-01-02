import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { CategoryIcon } from '#components/category-icon.tsx';
import { Button } from '#components/ui/button.tsx';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '#components/ui/dialog.tsx';
import { iconComponents, selectableIcons } from '#lib/category-icons.ts';
import type { SelectableIcon } from '#lib/category-icons.ts';
import { colorClasses } from '#lib/group-colors.ts';
import type { GroupColor } from '#lib/group-colors.ts';
import { cn } from '#lib/utils.ts';
import { Pencil, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface IconPickerProps {
    value: SelectableIcon;
    color: GroupColor;
    error?: string | undefined;
    onChange: (icon: SelectableIcon) => void;
}

export function IconPicker({ value, color, error, onChange }: IconPickerProps) {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="flex flex-col items-start gap-1.5">
            <span className="text-sm font-medium" aria-hidden>
                {t('categories.icon')}
            </span>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger
                    aria-label={t('categories.changeIcon')}
                    className="relative rounded-[14px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                    <CategoryIcon icon={value} color={color} size="lg" />
                    <span className="absolute -right-1.5 -bottom-1.5 flex size-5.5 items-center justify-center rounded-full border bg-background">
                        <Pencil className="size-3" aria-hidden />
                    </span>
                </DialogTrigger>
                <DialogContent className="max-md:h-dvh max-md:max-h-none max-md:rounded-none">
                    <DialogHeader>
                        <DialogTitle>{t('categories.icon')}</DialogTitle>
                        <DialogClose render={<Button variant="secondary" size="icon-xl" />}>
                            <X aria-hidden />
                            <span className="sr-only">{t('form.close')}</span>
                        </DialogClose>
                    </DialogHeader>
                    <RadioGroup
                        aria-label={t('categories.icon')}
                        value={value}
                        onValueChange={onChange}
                        className="grid grid-cols-5 gap-3.5"
                    >
                        {selectableIcons.map((icon) => {
                            const Icon = iconComponents[icon];
                            return (
                                <Radio.Root
                                    key={icon}
                                    value={icon}
                                    aria-label={t(`icons.${icon}`)}
                                    onClick={() => setIsOpen(false)}
                                    className={cn(
                                        'flex h-14.5 cursor-pointer items-center justify-center rounded-2xl text-neutral-800 ring-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring data-checked:ring-2 data-checked:ring-neutral-950 data-checked:focus-visible:ring-ring',
                                        icon === value ? colorClasses[color] : 'bg-muted',
                                    )}
                                >
                                    <Icon className="size-6" aria-hidden />
                                </Radio.Root>
                            );
                        })}
                    </RadioGroup>
                </DialogContent>
            </Dialog>
            {error && <p className="max-w-28 text-sm text-destructive">{error}</p>}
        </div>
    );
}
