import { Router } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { TransactionHandler } from '#in/http/handlers/transaction.handler.ts';
import { TransactionRouter } from '#in/http/routers/transaction.router.ts';

vi.mock('express');

describe('TransactionRouter', () => {
    let expressRouter: Mocked<Router>;

    beforeEach(() => {
        expressRouter = { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } as any;
        vi.mocked(Router).mockReturnValue(expressRouter);
    });

    describe('constructor', () => {
        describe('GIVEN a handler', () => {
            describe('WHEN building the router', () => {
                it('THEN mounts at /api/v1/transactions AND routes each method', () => {
                    const handler: TransactionHandler = {
                        list: vi.fn(),
                        getById: vi.fn(),
                        create: vi.fn(),
                        update: vi.fn(),
                        delete: vi.fn(),
                    } as any;

                    const router = new TransactionRouter(handler);

                    expect(router.basePath).toBe('/api/v1/transactions');
                    expect(expressRouter.get.mock.calls).toEqual([
                        ['/', handler.list],
                        ['/:id', handler.getById],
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
