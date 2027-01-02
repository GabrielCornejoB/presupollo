import { useQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';

export const expenseKey = (id: string | undefined) => ['transactions', 'detail', id];

export function useExpense(id: string | undefined) {
    return useQuery({
        queryKey: expenseKey(id),
        queryFn: () =>
            unwrap(apiClient.GET('/transactions/{id}', { params: { path: { id: id! } } })),
        enabled: id !== undefined,
        retry: false,
    });
}
