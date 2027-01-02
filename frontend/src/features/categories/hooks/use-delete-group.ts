import { useMutation, useQueryClient } from '@tanstack/react-query';
import { expectNoContent } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import { categoriesKey } from '#hooks/use-categories.ts';
import { categoryGroupsKey } from '#hooks/use-category-groups.ts';

export function useDeleteGroup() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) =>
            expectNoContent(
                apiClient.DELETE('/category-groups/{id}', { params: { path: { id } } }),
            ),
        // Its categories move to Ungrouped, so both lists change.
        onSuccess: () =>
            Promise.all(
                [categoriesKey, categoryGroupsKey].map((queryKey) =>
                    queryClient.invalidateQueries({ queryKey }),
                ),
            ),
    });
}
