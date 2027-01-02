import { useQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';

export function usePaymentMethods() {
    return useQuery({
        queryKey: ['payment-methods'],
        queryFn: () => unwrap(apiClient.GET('/payment-methods')),
        select: ({ items }) => items,
        retry: false,
    });
}
