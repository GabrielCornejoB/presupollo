import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HealthHandler } from './health.handler.ts';

describe('HealthHandler', () => {
    let useCase: any;
    let mapper: any;
    let res: any;
    let handler: HealthHandler;

    beforeEach(() => {
        useCase = { check: vi.fn() };
        mapper = { toResponse: vi.fn() };
        res = { json: vi.fn() };
        handler = new HealthHandler(useCase, mapper);
    });

    describe('get', () => {
        describe('GIVEN the checks pass', () => {
            describe('WHEN getting the health', () => {
                it('THEN answers with the mapped health', async () => {
                    const health = { name: 'Presupollo', appVersion: '0.0.0', buildVersion: 'dev' };
                    const response = { status: 'up', ...health };
                    useCase.check.mockResolvedValue(health);
                    mapper.toResponse.mockReturnValue(response);

                    await handler.get({} as any, res);

                    expect(mapper.toResponse).toHaveBeenCalledExactlyOnceWith(health);
                    expect(res.json).toHaveBeenCalledExactlyOnceWith(response);
                });
            });
        });

        describe('GIVEN a check fails', () => {
            describe('WHEN getting the health', () => {
                it('THEN rejects with the error for the error handler AND sends nothing', async () => {
                    const error = new Error('unavailable');
                    useCase.check.mockRejectedValue(error);

                    const act = handler.get({} as any, res);

                    await expect(act).rejects.toBe(error);
                    expect(res.json).not.toHaveBeenCalled();
                });
            });
        });
    });
});
