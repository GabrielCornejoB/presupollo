import { useQuery } from '@tanstack/react-query';
import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';

export function useHealth() {
    return useQuery({
        queryKey: ['health'],
        queryFn: () => unwrap(apiClient.GET('/health')),
        retry: false,
    });
}
