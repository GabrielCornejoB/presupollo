import type { Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { AppHealth } from '#domain/models/app-health.model.ts';
import type { HealthUseCase } from '#domain/use-cases/health.use-case.ts';

import type { components } from '../api/schema.d.ts';
import type { HealthHttpMapper } from '../mappers/health.http-mapper.ts';
import { HealthHandler } from './health.handler.ts';

type HealthResponse = components['schemas']['Health'];

describe('HealthHandler', () => {
    let useCase: Mocked<HealthUseCase>;
    let mapper: Mocked<HealthHttpMapper>;
    let res: Mocked<Response>;
    let handler: HealthHandler;

    beforeEach(() => {
        useCase = { check: vi.fn() } as any;
        mapper = { toResponse: vi.fn() };
        res = { json: vi.fn() } as any;
        handler = new HealthHandler(useCase, mapper);
    });

    describe('get', () => {
        describe('GIVEN the checks pass', () => {
            describe('WHEN getting the health', () => {
                it('THEN answers with the mapped health', async () => {
                    const health: AppHealth = {
                        name: 'Presupollo',
                        appVersion: '0.0.0',
                        buildVersion: 'dev',
                    };
                    const response: HealthResponse = { status: 'up', ...health };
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
