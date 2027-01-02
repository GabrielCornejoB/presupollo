import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import type { components } from '#api/schema.d.ts';
import { categoryGroupsKey } from '#hooks/use-category-groups.ts';
import { changedFields } from '#lib/changed-fields.ts';

type CategoryGroup = components['schemas']['CategoryGroup'];
type CreateCategoryGroup = components['schemas']['CreateCategoryGroup'];

/** Edits the given group, or creates one if there is none. */
export function useSaveGroup(group: CategoryGroup | undefined) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (values: CreateCategoryGroup) => {
            if (!group) return unwrap(apiClient.POST('/category-groups', { body: values }));

            const changes = changedFields(group, values);
            if (!changes) return group;
            const params = { path: { id: group.id } };
            return unwrap(apiClient.PATCH('/category-groups/{id}', { params, body: changes }));
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: categoryGroupsKey }),
    });
}
