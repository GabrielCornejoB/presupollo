import { unwrap } from '#api/api-result.ts';
import { apiClient } from '#api/client.ts';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetchHealth } from './health.api.ts';

vi.mock('#api/client.ts', () => ({ apiClient: { GET: vi.fn() } }));
vi.mock('#api/api-result.ts');

describe('fetchHealth', () => {
    beforeEach(() => {
        vi.mocked(apiClient.GET).mockReturnValue('request' as any);
    });

    describe('GIVEN the API answers', () => {
        describe('WHEN fetching the health', () => {
            it('THEN calls GET /health AND returns the unwrapped health', async () => {
                const health = {
                    status: 'up',
                    name: 'Presupollo',
                    appVersion: '0.0.0',
                    buildVersion: 'dev',
                };
                vi.mocked(unwrap).mockResolvedValue(health);

                const result = await fetchHealth();

                expect(apiClient.GET).toHaveBeenCalledExactlyOnceWith('/health');
                expect(unwrap).toHaveBeenCalledExactlyOnceWith('request');
                expect(result).toEqual(health);
            });
        });
    });

    describe('GIVEN unwrapping fails', () => {
        describe('WHEN fetching the health', () => {
            it('THEN rejects with that error', async () => {
                const error = new Error('unreachable');
                vi.mocked(unwrap).mockRejectedValue(error);

                const act = fetchHealth();

                await expect(act).rejects.toBe(error);
            });
        });
    });
});
