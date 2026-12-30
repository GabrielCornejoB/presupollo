import type { components } from '#api/schema.d.ts';
import { CategoryIcon } from '#components/category-icon.tsx';
import { GroupDot } from '#components/group-dot.tsx';
import { Badge } from '#components/ui/badge.tsx';
import { Button } from '#components/ui/button.tsx';
import { cn } from '#lib/utils.ts';
import { ChevronRight, Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { isEditableCategory } from '../category-form-section.tsx';
import type { EditableCategory } from '../category-form-section.tsx';
import { isEditableGroup } from '../group-form-section.tsx';
import type { EditableGroup } from '../group-form-section.tsx';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

interface GroupCardProps {
    group: CategoryGroup;
    categories: Category[];
    onEditGroup: (group: EditableGroup) => void;
    onEditCategory: (category: EditableCategory) => void;
}

const rowClass =
    'flex h-13 w-full items-center gap-3 border-b border-neutral-100 px-5 font-medium md:px-4';

export function GroupCard({ group, categories, onEditGroup, onEditCategory }: GroupCardProps) {
    const { t } = useTranslation();
    const builtInBadge = <Badge variant="secondary">{t('categories.builtIn')}</Badge>;

    function row(category: Category) {
        const content = (
            <>
                <CategoryIcon icon={category.icon} color={group.color} />
                <span className="flex-1 truncate text-left">{category.name}</span>
            </>
        );
        if (!isEditableCategory(category)) {
            return (
                <div className={rowClass}>
                    {content}
                    {builtInBadge}
                </div>
            );
        }
        return (
            <button
                type="button"
                className={cn(
                    rowClass,
                    '-outline-offset-2 hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring',
                )}
                onClick={() => onEditCategory(category)}
            >
                {content}
                <ChevronRight className="size-4.5 shrink-0 text-muted-foreground" aria-hidden />
            </button>
        );
    }

    return (
        <section className="min-w-0 md:overflow-hidden md:rounded-xl md:border">
            <div className="flex min-h-11 items-center justify-between gap-2 px-5 pt-2 md:min-h-12 md:bg-sidebar md:px-4 md:pt-0">
                <h2 className="flex min-w-0 items-center gap-2 text-sm font-semibold text-neutral-600 md:text-[0.9375rem] md:text-foreground">
                    <GroupDot color={group.color} />
                    <span className="truncate">{group.name}</span>
                </h2>
                {isEditableGroup(group) ? (
                    <Button
                        variant="ghost"
                        size="icon-xl"
                        className="-mr-3 text-muted-foreground"
                        aria-label={t('categories.editGroupNamed', { name: group.name })}
                        onClick={() => onEditGroup(group)}
                    >
                        <Pencil className="size-4.5" aria-hidden />
                    </Button>
                ) : (
                    builtInBadge
                )}
            </div>
            {categories.length === 0 && (
                <p className="px-5 py-3 text-[0.9375rem] text-muted-foreground md:px-4">
                    {t('categories.emptyGroup')}
                </p>
            )}
            <ul>
                {categories.map((category) => (
                    <li key={category.id} className="md:last:*:border-b-0">
                        {row(category)}
                    </li>
                ))}
            </ul>
        </section>
    );
}
