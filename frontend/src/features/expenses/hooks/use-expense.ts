import { useQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';

/** Reads nothing without an id, as when creating an expense. */
export function useExpense(id: string | undefined) {
    return useQuery({
        queryKey: ['transactions', 'detail', id],
        queryFn: () =>
            unwrap(apiClient.GET('/transactions/{id}', { params: { path: { id: id! } } })),
        enabled: id !== undefined,
        retry: false,
    });
}
