import type { components } from '#api/schema.d.ts';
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
import { Folder, Plus, Tag } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CategoryFormSection } from './category-form-section.tsx';
import { GroupCard } from './components/group-card.tsx';
import { LoadingCategories } from './components/loading-categories.tsx';
import { DeleteSection } from './delete-section.tsx';
import { GroupFormSection } from './group-form-section.tsx';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

type OpenDialog =
    | { kind: 'category'; category?: Category }
    | { kind: 'group'; group?: CategoryGroup }
    | { kind: 'delete'; record: Category | CategoryGroup };

export function CategoriesScreen() {
    const { t } = useTranslation();
    const groupsQuery = useCategoryGroups();
    const categoriesQuery = useCategories();
    const [openDialog, setOpenDialog] = useState<OpenDialog | null>(null);

    if (!groupsQuery.data || !categoriesQuery.data) {
        const error = groupsQuery.error ?? categoriesQuery.error;
        return (
            <Screen title={t('categories.title')}>
                {error ? (
                    <ErrorState
                        error={error}
                        onRetry={() => {
                            void groupsQuery.refetch();
                            void categoriesQuery.refetch();
                        }}
                    />
                ) : (
                    <LoadingCategories />
                )}
            </Screen>
        );
    }

    const groups = groupsQuery.data;
    const categories = categoriesQuery.data;
    const hasOnlyBuiltIn = [...groups, ...categories].every(({ isSystem }) => isSystem);
    const newCategory = () => setOpenDialog({ kind: 'category' });
    const newGroup = () => setOpenDialog({ kind: 'group' });
    const askToDelete = (record: Category | CategoryGroup) =>
        setOpenDialog({ kind: 'delete', record });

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
                {groups.map((group) => (
                    <GroupCard
                        key={group.id}
                        group={group}
                        categories={categories.filter(({ groupId }) => groupId === group.id)}
                        onEditGroup={(edited) => setOpenDialog({ kind: 'group', group: edited })}
                        onEditCategory={(edited) =>
                            setOpenDialog({ kind: 'category', category: edited })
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

            {openDialog?.kind === 'category' && (
                <CategoryFormSection
                    category={openDialog.category}
                    groups={groups}
                    onDelete={askToDelete}
                    onClosed={() => setOpenDialog(null)}
                />
            )}
            {openDialog?.kind === 'group' && (
                <GroupFormSection
                    group={openDialog.group}
                    groups={groups}
                    onDelete={askToDelete}
                    onClosed={() => setOpenDialog(null)}
                />
            )}
            {openDialog?.kind === 'delete' && (
                <DeleteSection record={openDialog.record} onClosed={() => setOpenDialog(null)} />
            )}
        </Screen>
    );
}
