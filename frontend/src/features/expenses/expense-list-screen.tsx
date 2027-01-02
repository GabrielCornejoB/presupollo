import { Link, Outlet } from '@tanstack/react-router';
import { ErrorState } from '#components/error-state.tsx';
import { Screen } from '#components/screen.tsx';
import { buttonVariants } from '#components/ui/button.tsx';
import { useCategories } from '#hooks/use-categories.ts';
import { useCategoryGroups } from '#hooks/use-category-groups.ts';
import { dayHeading, today } from '#lib/date.ts';
import { cn } from '#lib/utils.ts';
import { Plus, ReceiptText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ExpenseRow } from './components/expense-row.tsx';
import { LoadMore } from './components/load-more.tsx';
import { LoadingExpenses } from './components/loading-expenses.tsx';
import { groupByDay } from './group-by-day.ts';
import { useExpenses } from './hooks/use-expenses.ts';

export function ExpenseListScreen() {
    const { t, i18n } = useTranslation();
    const expensesQuery = useExpenses();
    const groupsQuery = useCategoryGroups();
    const categoriesQuery = useCategories();
    const { fetchNextPage } = expensesQuery;

    const expenses = expensesQuery.data;
    const groups = groupsQuery.data;
    const categories = categoriesQuery.data;
    const error = expensesQuery.error ?? groupsQuery.error ?? categoriesQuery.error;
    const isEmpty = expenses?.length === 0;

    const addButton = (className: string) => (
        <Link to="/expenses/new" className={cn(buttonVariants({ size: 'xl' }), className)}>
            <Plus data-icon="inline-start" aria-hidden />
            {t('expenses.add')}
        </Link>
    );

    function content() {
        if (!expenses || !groups || !categories) {
            if (!error) return <LoadingExpenses />;
            return (
                <ErrorState
                    error={error}
                    onRetry={() => {
                        void expensesQuery.refetch();
                        void groupsQuery.refetch();
                        void categoriesQuery.refetch();
                    }}
                />
            );
        }
        if (isEmpty) {
            return (
                <div className="flex flex-col items-center gap-4 px-8 pt-30 text-center">
                    <span className="flex size-16 items-center justify-center rounded-[20px] bg-muted text-neutral-600">
                        <ReceiptText className="size-7" aria-hidden />
                    </span>
                    <div className="flex flex-col gap-1.5">
                        <h2 className="text-lg font-semibold">{t('expenses.emptyTitle')}</h2>
                        <p className="text-neutral-600 md:hidden">{t('expenses.emptyPhone')}</p>
                        <p className="text-neutral-600 max-md:hidden">
                            {t('expenses.emptyDesktop')}
                        </p>
                    </div>
                    {addButton('max-md:hidden')}
                </div>
            );
        }

        const currentDay = today();
        return (
            <div className="flex flex-col md:gap-6">
                {groupByDay(expenses).map(({ date, items }) => (
                    <section key={date} className="md:flex md:flex-col md:gap-2">
                        <h2 className="px-5 pt-3.5 pb-1.5 text-[0.8125rem] font-medium text-neutral-500 md:p-0 md:text-sm">
                            {dayHeading(date, currentDay, i18n.language)}
                        </h2>
                        <ul className="md:overflow-hidden md:rounded-[10px] md:border">
                            {items.map((expense) => {
                                const category = categories.find(
                                    ({ id }) => id === expense.categoryId,
                                );
                                const group = groups.find(({ id }) => id === category?.groupId);
                                return (
                                    <ExpenseRow
                                        key={expense.id}
                                        expense={expense}
                                        category={category}
                                        color={group?.color ?? 'gray'}
                                    />
                                );
                            })}
                        </ul>
                    </section>
                ))}
                {expensesQuery.hasNextPage && (
                    <LoadMore
                        hasFailed={expensesQuery.isFetchNextPageError}
                        onLoadMore={() => void fetchNextPage({ cancelRefetch: false })}
                    />
                )}
            </div>
        );
    }

    return (
        <Screen title={t('expenses.title')} actions={!isEmpty && addButton('max-md:hidden')}>
            {content()}
            <Link
                to="/expenses/new"
                aria-label={t('expenses.add')}
                className={cn(
                    buttonVariants(),
                    'fixed right-5 bottom-24 z-20 size-14 rounded-full shadow-lg md:hidden',
                )}
            >
                <Plus className="size-5" aria-hidden />
            </Link>
            <Outlet />
        </Screen>
    );
}
