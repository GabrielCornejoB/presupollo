import { useQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';

export const categoriesKey = ['categories'];

export function useCategories() {
    return useQuery({
        queryKey: categoriesKey,
        queryFn: () => unwrap(apiClient.GET('/categories')),
        retry: false,
    });
}
