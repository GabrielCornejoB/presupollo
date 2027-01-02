import { beforeEach, describe, expect, it } from 'vitest';

import type { PaymentMethod } from '#domain/models/payment-method.model.ts';
import { PaymentMethodHttpMapper } from '#in/http/mappers/payment-method.mapper.ts';

describe('PaymentMethodHttpMapper', () => {
    let mapper: PaymentMethodHttpMapper;

    beforeEach(() => {
        mapper = new PaymentMethodHttpMapper();
    });

    describe('toResponse', () => {
        describe('GIVEN a payment method', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns every field of the contract', () => {
                    const paymentMethod: PaymentMethod = {
                        id: 'p1',
                        name: 'Main account',
                        createdAt: '2026-12-26T10:00:00.000Z',
                        updatedAt: '2026-12-26T10:00:00.000Z',
                        version: 1,
                    };

                    const response = mapper.toResponse(paymentMethod);

                    expect(response).toStrictEqual(paymentMethod);
                });
            });
        });
    });
});
