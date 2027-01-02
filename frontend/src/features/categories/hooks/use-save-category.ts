import { useMutation, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import type { components } from '#api/schema.d.ts';
import { categoriesKey } from '#hooks/use-categories.ts';
import { changedFields } from '#lib/changed-fields.ts';

type Category = components['schemas']['Category'];
type CreateCategory = components['schemas']['CreateCategory'];

/** Edits the given category, or creates one if there is none. */
export function useSaveCategory(category: Category | undefined) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (values: CreateCategory) => {
            if (!category) return unwrap(apiClient.POST('/categories', { body: values }));

            const changes = changedFields(category, values);
            if (!changes) return category;
            const params = { path: { id: category.id } };
            return unwrap(apiClient.PATCH('/categories/{id}', { params, body: changes }));
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: categoriesKey }),
    });
}
