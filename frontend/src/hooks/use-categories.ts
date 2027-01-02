import { useQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import { useTranslation } from 'react-i18next';

export const categoriesKey = ['categories'];

export function useCategories() {
    const { t } = useTranslation();

    return useQuery({
        queryKey: categoriesKey,
        queryFn: () => unwrap(apiClient.GET('/categories')),
        select: ({ items }) =>
            items.map((category) =>
                category.isSystem ? { ...category, name: t('categories.uncategorized') } : category,
            ),
        retry: false,
    });
}
