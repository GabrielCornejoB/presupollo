import { useQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import { useTranslation } from 'react-i18next';

export const categoryGroupsKey = ['category-groups'];

export function useCategoryGroups() {
    const { t } = useTranslation();

    return useQuery({
        queryKey: categoryGroupsKey,
        queryFn: () => unwrap(apiClient.GET('/category-groups')),
        select: ({ items }) =>
            items.map((group) =>
                group.isSystem ? { ...group, name: t('categories.ungrouped') } : group,
            ),
        retry: false,
    });
}
