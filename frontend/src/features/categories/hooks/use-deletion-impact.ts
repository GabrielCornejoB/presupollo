import { useQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import type { components } from '#api/schema.d.ts';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

/** Counts the expenses of a category, or the categories of a group, that deleting it would move. */
export function useDeletionImpact(record: Category | CategoryGroup) {
    const params = { path: { id: record.id } };

    return useQuery({
        queryKey: ['deletion-impact', record.id],
        queryFn: async () => {
            if ('groupId' in record) {
                const impact = await unwrap(
                    apiClient.GET('/categories/{id}/deletion-impact', { params }),
                );
                return impact.transactionCount;
            }
            const impact = await unwrap(
                apiClient.GET('/category-groups/{id}/deletion-impact', { params }),
            );
            return impact.categoryCount;
        },
        // A count from an earlier opening could be out of date.
        gcTime: 0,
        retry: false,
    });
}
