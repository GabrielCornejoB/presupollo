import { Router } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { HealthHandler } from '#in/http/handlers/health.handler.ts';
import { HealthRouter } from '#in/http/routers/health.router.ts';

vi.mock('express');

describe('HealthRouter', () => {
    let expressRouter: Mocked<Router>;

    beforeEach(() => {
        expressRouter = { get: vi.fn() } as any;
        vi.mocked(Router).mockReturnValue(expressRouter);
    });

    describe('constructor', () => {
        describe('GIVEN a health handler', () => {
            describe('WHEN building the router', () => {
                it('THEN mounts at /api/v1/health AND routes GET to the handler', () => {
                    const handler: HealthHandler = { get: vi.fn() } as any;

                    const router = new HealthRouter(handler);

                    expect(router.basePath).toBe('/api/v1/health');
                    expect(expressRouter.get).toHaveBeenCalledExactlyOnceWith('/', handler.get);
                });
            });
        });
    });
});
