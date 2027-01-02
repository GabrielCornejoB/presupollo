import { useMutation, useQueryClient } from '@tanstack/react-query';
import { expectNoContent } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import { categoriesKey } from '#hooks/use-categories.ts';

export function useDeleteCategory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) =>
            expectNoContent(apiClient.DELETE('/categories/{id}', { params: { path: { id } } })),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: categoriesKey }),
    });
}
