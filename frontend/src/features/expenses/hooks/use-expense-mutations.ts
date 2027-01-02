import { useMutation, useQueryClient } from '@tanstack/react-query';
import { expectNoContent, unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import type { components } from '#api/schema.d.ts';

import { createBody, updateBody, type ExpenseValues } from '../expense-values.ts';
import { expenseKey } from './use-expense.ts';
import { expenseListKey } from './use-expenses.ts';

type Transaction = components['schemas']['Transaction'];

interface SavedExpense {
    expense: Transaction | undefined;
    values: ExpenseValues;
    paymentMethodId: string;
}

export function useExpenseMutations() {
    const queryClient = useQueryClient();
    const reloadList = () => queryClient.invalidateQueries({ queryKey: expenseListKey });

    const save = useMutation({
        mutationFn: async ({ expense, values, paymentMethodId }: SavedExpense) => {
            if (!expense) {
                const body = createBody(values, paymentMethodId);
                return unwrap(apiClient.POST('/transactions', { body }));
            }

            const changes = updateBody(expense, values);
            if (!changes) return expense;
            const params = { path: { id: expense.id } };
            return unwrap(apiClient.PATCH('/transactions/{id}', { params, body: changes }));
        },
        onSuccess: (saved) => {
            queryClient.setQueryData(expenseKey(saved.id), saved);
            return reloadList();
        },
    });

    const remove = useMutation({
        mutationFn: (id: string) =>
            expectNoContent(apiClient.DELETE('/transactions/{id}', { params: { path: { id } } })),
        onSuccess: (_, id) => {
            queryClient.removeQueries({ queryKey: expenseKey(id) });
            return reloadList();
        },
    });

    return { save, remove };
}
