import { ErrorState } from '#components/error-state.tsx';
import { Screen } from '#components/screen.tsx';
import { Button } from '#components/ui/button.tsx';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '#components/ui/dropdown-menu.tsx';
import { useCategories } from '#hooks/use-categories.ts';
import { useCategoryGroups } from '#hooks/use-category-groups.ts';
import { arrangeCategories } from '#lib/arrange-categories.ts';
import { Folder, Plus, Tag } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CategoryFormSection } from './category-form-section.tsx';
import { GroupCard } from './components/group-card.tsx';
import { LoadingCategories } from './components/loading-categories.tsx';
import type { EditableCategory, EditableGroup } from './editable.ts';
import { GroupFormSection } from './group-form-section.tsx';

type OpenForm =
    { kind: 'category'; category?: EditableCategory } | { kind: 'group'; group?: EditableGroup };

export function CategoriesScreen() {
    const { t, i18n } = useTranslation();
    const groupsQuery = useCategoryGroups();
    const categoriesQuery = useCategories();
    const [openForm, setOpenForm] = useState<OpenForm | null>(null);

    if (!groupsQuery.data || !categoriesQuery.data) {
        const error = groupsQuery.error ?? categoriesQuery.error;
        return (
            <Screen title={t('categories.title')}>
                {error ? (
                    <ErrorState
                        error={error}
                        isRetrying={groupsQuery.isFetching || categoriesQuery.isFetching}
                        onRetry={() => {
                            void groupsQuery.refetch();
                            void categoriesQuery.refetch();
                        }}
                    />
                ) : (
                    <LoadingCategories label={t('categories.loading')} />
                )}
            </Screen>
        );
    }

    const arranged = arrangeCategories(
        groupsQuery.data.items,
        categoriesQuery.data.items,
        { ungrouped: t('categories.ungrouped'), uncategorized: t('categories.uncategorized') },
        i18n.language,
    );
    const groups = arranged.map(({ group }) => group);
    const hasOnlyBuiltIn = arranged.every(
        ({ group, categories }) => group.isSystem && categories.every(({ isSystem }) => isSystem),
    );
    const newCategory = () => setOpenForm({ kind: 'category' });
    const newGroup = () => setOpenForm({ kind: 'group' });

    return (
        <Screen
            title={t('categories.title')}
            actions={
                <div className="flex gap-3 max-md:hidden">
                    <Button variant="outline" size="xl" onClick={newGroup}>
                        <Folder data-icon="inline-start" aria-hidden />
                        {t('categories.newGroup')}
                    </Button>
                    <Button size="xl" onClick={newCategory}>
                        <Plus data-icon="inline-start" aria-hidden />
                        {t('categories.newCategory')}
                    </Button>
                </div>
            }
        >
            {hasOnlyBuiltIn && (
                <div className="mx-5 mt-2 mb-3 flex flex-col gap-1.5 rounded-[14px] bg-muted p-4 md:m-0">
                    <h2 className="font-semibold">{t('categories.emptyTitle')}</h2>
                    <p className="text-neutral-600">{t('categories.emptyDetail')}</p>
                </div>
            )}

            <div className="grid items-start md:grid-cols-[repeat(auto-fit,minmax(300px,1fr))] md:gap-5">
                {arranged.map(({ group, categories }) => (
                    <GroupCard
                        key={group.id}
                        group={group}
                        categories={categories}
                        onEditGroup={(edited) => setOpenForm({ kind: 'group', group: edited })}
                        onEditCategory={(edited) =>
                            setOpenForm({ kind: 'category', category: edited })
                        }
                    />
                ))}
            </div>

            <DropdownMenu>
                <DropdownMenuTrigger
                    aria-label={t('categories.add')}
                    render={
                        <Button className="fixed right-5 bottom-24 z-20 size-14 rounded-full shadow-lg md:hidden" />
                    }
                >
                    <Plus className="size-5" aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="end" sideOffset={12} className="w-52.5">
                    <DropdownMenuGroup>
                        <DropdownMenuItem onClick={newCategory}>
                            <Tag aria-hidden />
                            {t('categories.newCategory')}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={newGroup}>
                            <Folder aria-hidden />
                            {t('categories.newGroup')}
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {openForm?.kind === 'category' && (
                <CategoryFormSection
                    category={openForm.category}
                    groups={groups}
                    onClosed={() => setOpenForm(null)}
                />
            )}
            {openForm?.kind === 'group' && (
                <GroupFormSection
                    group={openForm.group}
                    groups={groups}
                    onClosed={() => setOpenForm(null)}
                />
            )}
        </Screen>
    );
}
