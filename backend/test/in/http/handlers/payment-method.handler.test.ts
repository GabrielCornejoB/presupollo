import type { Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { PaymentMethodUseCase } from '#domain/use-cases/payment-method.use-case.ts';
import { PaymentMethodHandler } from '#in/http/handlers/payment-method.handler.ts';
import type { PaymentMethodHttpMapper } from '#in/http/mappers/payment-method.mapper.ts';

describe('PaymentMethodHandler', () => {
    let paymentMethods: Mocked<PaymentMethodUseCase>;
    let mapper: Mocked<PaymentMethodHttpMapper>;
    let res: Mocked<Response>;
    let handler: PaymentMethodHandler;

    beforeEach(() => {
        paymentMethods = { list: vi.fn() } as any;
        mapper = { toResponse: vi.fn() };
        res = { json: vi.fn() } as any;
        handler = new PaymentMethodHandler(paymentMethods, mapper);
    });

    describe('list', () => {
        describe('GIVEN some records', () => {
            describe('WHEN listing them', () => {
                it('THEN responds with every one of them mapped, inside items', async () => {
                    paymentMethods.list.mockResolvedValue([{ id: 'p1' }] as any);
                    mapper.toResponse.mockReturnValue({ id: 'response p1' } as any);

                    await handler.list({} as any, res);

                    expect(res.json).toHaveBeenCalledExactlyOnceWith({
                        items: [{ id: 'response p1' }],
                    });
                });
            });
        });
    });
});
