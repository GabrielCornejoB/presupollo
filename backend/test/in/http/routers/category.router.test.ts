import { Router } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { CategoryHandler } from '#in/http/handlers/category.handler.ts';
import { CategoryRouter } from '#in/http/routers/category.router.ts';

vi.mock('express');

describe('CategoryRouter', () => {
    let expressRouter: Mocked<Router>;

    beforeEach(() => {
        expressRouter = { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } as any;
        vi.mocked(Router).mockReturnValue(expressRouter);
    });

    describe('constructor', () => {
        describe('GIVEN a handler', () => {
            describe('WHEN building the router', () => {
                it('THEN mounts at /api/v1/categories AND routes each method to its endpoint', () => {
                    const handler: CategoryHandler = {
                        list: vi.fn(),
                        create: vi.fn(),
                        update: vi.fn(),
                        getDeletionImpact: vi.fn(),
                        delete: vi.fn(),
                    } as any;

                    const router = new CategoryRouter(handler);

                    expect(router.basePath).toBe('/api/v1/categories');
                    expect(expressRouter.get.mock.calls).toEqual([
                        ['/', handler.list],
                        ['/:id/deletion-impact', handler.getDeletionImpact],
                    ]);
                    expect(expressRouter.post).toHaveBeenCalledExactlyOnceWith('/', handler.create);
                    expect(expressRouter.patch).toHaveBeenCalledExactlyOnceWith(
                        '/:id',
                        handler.update,
                    );
                    expect(expressRouter.delete).toHaveBeenCalledExactlyOnceWith(
                        '/:id',
                        handler.delete,
                    );
                });
            });
        });
    });
});
