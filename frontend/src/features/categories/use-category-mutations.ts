import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import type { components } from '#api/schema.d.ts';
import { categoriesKey } from '#hooks/use-categories.ts';

type CreateCategory = components['schemas']['CreateCategory'];
type UpdateCategory = components['schemas']['UpdateCategory'];

export function useCategoryMutations() {
    const queryClient = useQueryClient();
    const onSuccess = () => queryClient.invalidateQueries({ queryKey: categoriesKey });

    const create = useMutation({
        mutationFn: (body: CreateCategory) => unwrap(apiClient.POST('/categories', { body })),
        onSuccess,
    });
    const update = useMutation({
        mutationFn: ({ id, changes }: { id: string; changes: UpdateCategory }) =>
            unwrap(
                apiClient.PATCH('/categories/{id}', { params: { path: { id } }, body: changes }),
            ),
        onSuccess,
    });

    return { create, update };
}
