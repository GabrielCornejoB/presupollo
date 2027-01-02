import { useInfiniteQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';

export const expenseListKey = ['transactions', 'list'];

export function useExpenses() {
    return useInfiniteQuery({
        queryKey: expenseListKey,
        queryFn: ({ pageParam }) =>
            unwrap(
                apiClient.GET('/transactions', {
                    params: { query: pageParam ? { page: pageParam } : {} },
                }),
            ),
        initialPageParam: '',
        getNextPageParam: ({ nextPage }) => nextPage,
        select: ({ pages }) => pages.flatMap(({ items }) => items),
        retry: false,
    });
}
