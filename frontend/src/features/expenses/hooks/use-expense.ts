import { useQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';

export function useExpense(id: string | undefined) {
    return useQuery({
        queryKey: ['transactions', 'detail', id],
        queryFn: () =>
            unwrap(apiClient.GET('/transactions/{id}', { params: { path: { id: id! } } })),
        enabled: id !== undefined,
        retry: false,
        // A cached copy would show the values from before an edit, or a deleted expense
        gcTime: 0,
    });
}
