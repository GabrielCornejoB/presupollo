import { Router } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { PaymentMethodHandler } from '#in/http/handlers/payment-method.handler.ts';
import { PaymentMethodRouter } from '#in/http/routers/payment-method.router.ts';

vi.mock('express');

describe('PaymentMethodRouter', () => {
    let expressRouter: Mocked<Router>;

    beforeEach(() => {
        expressRouter = { get: vi.fn() } as any;
        vi.mocked(Router).mockReturnValue(expressRouter);
    });

    describe('constructor', () => {
        describe('GIVEN a handler', () => {
            describe('WHEN building the router', () => {
                it('THEN mounts at /api/v1/payment-methods AND routes the list', () => {
                    const handler: PaymentMethodHandler = { list: vi.fn() } as any;

                    const router = new PaymentMethodRouter(handler);

                    expect(router.basePath).toBe('/api/v1/payment-methods');
                    expect(expressRouter.get).toHaveBeenCalledExactlyOnceWith('/', handler.list);
                });
            });
        });
    });
});
