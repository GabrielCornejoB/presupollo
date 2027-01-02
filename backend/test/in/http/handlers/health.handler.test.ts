import type { Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { AppHealth } from '#domain/models/app-health.model.ts';
import type { HealthUseCase } from '#domain/use-cases/health.use-case.ts';
import { HealthHandler } from '#in/http/handlers/health.handler.ts';

describe('HealthHandler', () => {
    let useCase: Mocked<HealthUseCase>;
    let res: Mocked<Response>;
    let handler: HealthHandler;

    beforeEach(() => {
        useCase = { check: vi.fn() } as any;
        res = { json: vi.fn() } as any;
        handler = new HealthHandler(useCase);
    });

    describe('get', () => {
        describe('GIVEN the checks pass', () => {
            describe('WHEN getting the health', () => {
                it('THEN answers with the health marked as up', async () => {
                    const health: AppHealth = {
                        name: 'Presupollo',
                        appVersion: '0.0.0',
                        buildVersion: 'dev',
                    };
                    useCase.check.mockResolvedValue(health);

                    await handler.get({} as any, res);

                    expect(res.json).toHaveBeenCalledExactlyOnceWith({
                        status: 'up',
                        name: 'Presupollo',
                        appVersion: '0.0.0',
                        buildVersion: 'dev',
                    });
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
