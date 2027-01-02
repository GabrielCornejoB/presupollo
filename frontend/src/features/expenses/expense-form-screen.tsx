import { useNavigate, useParams } from '@tanstack/react-router';
import { fieldErrors } from '#api/api-result.ts';
import { ConfirmDeleteDialog } from '#components/confirm-delete-dialog.tsx';
import { ErrorState } from '#components/error-state.tsx';
import { FormDialog } from '#components/form-dialog.tsx';
import { FormField } from '#components/form-field.tsx';
import { Button } from '#components/ui/button.tsx';
import { Input } from '#components/ui/input.tsx';
import { Skeleton } from '#components/ui/skeleton.tsx';
import { useCategories } from '#hooks/use-categories.ts';
import { useCategoryGroups } from '#hooks/use-category-groups.ts';
import { formatAmount } from '#lib/amount.ts';
import { today } from '#lib/date.ts';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AmountField } from './components/amount-field.tsx';
import { CategoryPicker } from './components/category-picker.tsx';
import { DateField } from './components/date-field.tsx';
import { missingFields, type ExpenseValues } from './expense-values.ts';
import { useExpenseMutations } from './hooks/use-expense-mutations.ts';
import { useExpense } from './hooks/use-expense.ts';
import { usePaymentMethods } from './hooks/use-payment-methods.ts';

/** Creates an expense, or edits the one in the route. */
export function ExpenseFormScreen() {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const { expenseId } = useParams({ strict: false });
    const expenseQuery = useExpense(expenseId);
    const groupsQuery = useCategoryGroups();
    const categoriesQuery = useCategories();
    const paymentMethodsQuery = usePaymentMethods();
    const { save, remove } = useExpenseMutations();
    const [isOpen, setIsOpen] = useState(true);
    const [isConfirming, setIsConfirming] = useState(false);
    const [edited, setEdited] = useState<Partial<ExpenseValues>>({});
    const [missing, setMissing] = useState<ReturnType<typeof missingFields>>();

    const expense = expenseQuery.data;
    const groups = groupsQuery.data;
    const categories = categoriesQuery.data;
    const paymentMethod = paymentMethodsQuery.data?.[0];
    const isReady = Boolean(groups && categories && paymentMethod && (!expenseId || expense));
    const loadError =
        expenseQuery.error ??
        groupsQuery.error ??
        categoriesQuery.error ??
        paymentMethodsQuery.error;

    const values: ExpenseValues = {
        amount: expense ? String(expense.amount.amountMinor / 100) : '',
        categoryId: expense?.categoryId ?? '',
        date: expense?.date ?? today(),
        description: expense?.description ?? '',
        ...edited,
    };
    const change = (changes: Partial<ExpenseValues>) =>
        setEdited((previous) => ({ ...previous, ...changes }));

    const errors = fieldErrors(save.error);
    const amountError = missing?.amount
        ? t('expenses.amountRequired')
        : (errors['amount/amountMinor'] ?? errors['amount']);
    const categoryError = missing?.categoryId ? t('expenses.chooseCategory') : errors['categoryId'];
    const dateError = missing?.date ? t('expenses.chooseDate') : errors['date'];

    function submit() {
        if (!paymentMethod) return;
        const found = missingFields(values);
        setMissing(found);
        if (Object.values(found).some(Boolean)) {
            save.reset();
            return;
        }
        save.mutate(
            { expense, values, paymentMethodId: paymentMethod.id },
            { onSuccess: () => setIsOpen(false) },
        );
    }

    function fields() {
        if (!isReady) {
            if (loadError) {
                return (
                    <ErrorState
                        error={loadError}
                        onRetry={() => {
                            if (expenseId) void expenseQuery.refetch();
                            void groupsQuery.refetch();
                            void categoriesQuery.refetch();
                            void paymentMethodsQuery.refetch();
                        }}
                    />
                );
            }
            return (
                <>
                    <output className="sr-only">{t('expenses.loading')}</output>
                    <Skeleton className="h-17 rounded-xl" />
                    <Skeleton className="h-12 rounded-xl" />
                    <Skeleton className="h-12 rounded-xl" />
                    <Skeleton className="h-12 rounded-xl" />
                </>
            );
        }

        return (
            <>
                <FormField label={t('expenses.amount')} error={amountError}>
                    <AmountField value={values.amount} onChange={(amount) => change({ amount })} />
                </FormField>
                <FormField label={t('expenses.category')} error={categoryError}>
                    <CategoryPicker
                        value={values.categoryId}
                        groups={groups!}
                        categories={categories!}
                        onChange={(categoryId) => change({ categoryId })}
                    />
                </FormField>
                <FormField label={t('expenses.date')} error={dateError}>
                    <DateField value={values.date} onChange={(date) => change({ date })} />
                </FormField>
                <FormField label={t('expenses.description')} error={errors['description']}>
                    <Input
                        value={values.description}
                        autoComplete="off"
                        placeholder={t('expenses.descriptionPlaceholder')}
                        onChange={(event) => change({ description: event.target.value })}
                    />
                </FormField>
            </>
        );
    }

    const categoryName = categories?.find(({ id }) => id === expense?.categoryId)?.name;

    return (
        <>
            <FormDialog
                title={t(expenseId ? 'expenses.edit' : 'expenses.new')}
                open={isOpen}
                error={save.error}
                isSaving={save.isPending}
                canSave={isReady}
                isFullScreen
                secondaryAction={
                    expense && (
                        <Button
                            type="button"
                            variant="outline"
                            size="xl"
                            className="text-destructive max-md:w-12 max-md:px-0"
                            onClick={() => {
                                remove.reset();
                                setIsConfirming(true);
                            }}
                        >
                            <Trash2 className="md:hidden" aria-hidden />
                            <span className="max-md:sr-only">{t('form.delete')}</span>
                        </Button>
                    )
                }
                onSubmit={submit}
                onClose={() => setIsOpen(false)}
                onClosed={() => void navigate({ to: '/expenses', replace: true })}
            >
                {/* Keeps the fields from growing to fill the phone's screen */}
                <div className="flex flex-col gap-5">{fields()}</div>
            </FormDialog>
            {expense && (
                <ConfirmDeleteDialog
                    open={isConfirming}
                    title={t('expenses.deleteTitle')}
                    detail={t('expenses.deleteDetail', {
                        name: expense.description ?? categoryName,
                        amount: formatAmount(expense.amount.amountMinor, i18n.language),
                    })}
                    error={remove.error}
                    isDeleting={remove.isPending}
                    onClose={() => setIsConfirming(false)}
                    onConfirm={() =>
                        remove.mutate(expense.id, {
                            onSuccess: () => {
                                setIsConfirming(false);
                                setIsOpen(false);
                            },
                        })
                    }
                />
            )}
        </>
    );
}
