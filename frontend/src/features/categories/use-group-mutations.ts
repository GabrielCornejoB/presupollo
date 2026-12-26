import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import type { components } from '#api/schema.d.ts';
import { categoryGroupsKey } from '#hooks/use-category-groups.ts';

type CreateCategoryGroup = components['schemas']['CreateCategoryGroup'];
type UpdateCategoryGroup = components['schemas']['UpdateCategoryGroup'];

export function useGroupMutations() {
    const queryClient = useQueryClient();
    const onSuccess = () => queryClient.invalidateQueries({ queryKey: categoryGroupsKey });

    const create = useMutation({
        mutationFn: (body: CreateCategoryGroup) =>
            unwrap(apiClient.POST('/category-groups', { body })),
        onSuccess,
    });
    const update = useMutation({
        mutationFn: ({ id, changes }: { id: string; changes: UpdateCategoryGroup }) =>
            unwrap(
                apiClient.PATCH('/category-groups/{id}', {
                    params: { path: { id } },
                    body: changes,
                }),
            ),
        onSuccess,
    });

    return { create, update };
}
