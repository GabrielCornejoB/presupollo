import { useQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';

export const categoryGroupsKey = ['category-groups'];

export function useCategoryGroups() {
    return useQuery({
        queryKey: categoryGroupsKey,
        queryFn: () => unwrap(apiClient.GET('/category-groups')),
        retry: false,
    });
}
