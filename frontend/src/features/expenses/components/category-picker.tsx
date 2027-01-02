import { Field } from '@base-ui/react/field';
import type { components } from '#api/schema.d.ts';
import { CategoryIcon } from '#components/category-icon.tsx';
import { Button } from '#components/ui/button.tsx';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '#components/ui/dialog.tsx';
import { Input } from '#components/ui/input.tsx';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { searchCategories } from '../search-categories.ts';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

interface CategoryPickerProps {
    value: string;
    groups: CategoryGroup[];
    categories: Category[];
    onChange: (categoryId: string) => void;
}

export function CategoryPicker({ value, groups, categories, onChange }: CategoryPickerProps) {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const selected = categories.find(({ id }) => id === value);
    const color = groups.find(({ id }) => id === selected?.groupId)?.color ?? 'gray';
    const found = searchCategories(groups, categories, search);

    function open() {
        setSearch('');
        setIsOpen(true);
    }

    return (
        <>
            <Field.Control
                render={(props) => (
                    <button {...props} type="button" onClick={open}>
                        {props.children}
                    </button>
                )}
                className="flex h-12 w-full items-center justify-between gap-2 rounded-xl border border-input px-3.5 text-left outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            >
                {selected ? (
                    <span className="flex min-w-0 items-center gap-2.5">
                        <CategoryIcon icon={selected.icon} color={color} size="sm" />
                        <span className="truncate">{selected.name}</span>
                    </span>
                ) : (
                    <span className="text-muted-foreground">{t('expenses.chooseCategory')}</span>
                )}
                <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </Field.Control>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-md:h-dvh max-md:max-h-dvh max-md:rounded-none md:h-140 md:max-h-[85dvh]">
                    <DialogHeader>
                        <DialogTitle>{t('expenses.category')}</DialogTitle>
                        <DialogClose render={<Button variant="secondary" size="icon-xl" />}>
                            <X aria-hidden />
                            <span className="sr-only">{t('form.close')}</span>
                        </DialogClose>
                    </DialogHeader>
                    {/* Its own field, or it takes the label and error of the one around the picker */}
                    <Field.Root className="relative">
                        <Search
                            className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden
                        />
                        <Input
                            value={search}
                            autoComplete="off"
                            aria-label={t('expenses.searchCategories')}
                            placeholder={t('expenses.searchCategories')}
                            className="pl-10"
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </Field.Root>
                    <div className="-mx-2 min-h-0 flex-1 overflow-y-auto">
                        {found.length === 0 && (
                            <p className="px-2 text-neutral-600">{t('expenses.noCategories')}</p>
                        )}
                        {found.map(({ group, categories: options }) => (
                            <section key={group.id}>
                                <h3 className="px-2 pt-3 pb-1 text-[0.8125rem] font-medium text-neutral-500">
                                    {group.name}
                                </h3>
                                {options.map(({ id, name, icon }) => (
                                    <button
                                        key={id}
                                        type="button"
                                        aria-pressed={id === value}
                                        className="flex h-12 w-full items-center gap-3 rounded-lg px-2 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                                        onClick={() => {
                                            onChange(id);
                                            setIsOpen(false);
                                        }}
                                    >
                                        <CategoryIcon icon={icon} color={group.color} size="sm" />
                                        <span className="flex-1 truncate">{name}</span>
                                        {id === value && <Check className="size-4" aria-hidden />}
                                    </button>
                                ))}
                            </section>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
