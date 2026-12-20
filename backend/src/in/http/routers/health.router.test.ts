import { Router } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HealthRouter } from './health.router.ts';

vi.mock('express');

describe('HealthRouter', () => {
    let expressRouter: any;

    beforeEach(() => {
        expressRouter = { get: vi.fn() };
        vi.mocked(Router).mockReturnValue(expressRouter);
    });

    describe('constructor', () => {
        describe('GIVEN a health handler', () => {
            describe('WHEN building the router', () => {
                it('THEN mounts at /api/v1/health AND routes GET to the handler', () => {
                    const handler: any = { get: vi.fn() };

                    const router = new HealthRouter(handler);

                    expect(router.basePath).toBe('/api/v1/health');
                    expect(expressRouter.get).toHaveBeenCalledExactlyOnceWith('/', handler.get);
                });
            });
        });
    });
});
