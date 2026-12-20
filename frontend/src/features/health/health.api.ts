import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';

import type { Health } from './health.model.ts';

export function fetchHealth(): Promise<Health> {
    return unwrap(apiClient.GET('/health'));
}
