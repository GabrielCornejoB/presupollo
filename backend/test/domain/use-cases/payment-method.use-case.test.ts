import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { PaymentMethod } from '#domain/models/payment-method.model.ts';
import type { PaymentMethodRepository } from '#domain/ports/payment-method.repository.ts';
import { PaymentMethodUseCase } from '#domain/use-cases/payment-method.use-case.ts';

describe('PaymentMethodUseCase', () => {
    let paymentMethods: Mocked<PaymentMethodRepository>;
    let useCase: PaymentMethodUseCase;

    beforeEach(() => {
        paymentMethods = { findAll: vi.fn(), findById: vi.fn() };
        useCase = new PaymentMethodUseCase(paymentMethods);
    });

    describe('list', () => {
        describe('GIVEN some records', () => {
            describe('WHEN listing them', () => {
                it('THEN returns all of them', async () => {
                    const records: PaymentMethod[] = [{ id: 'p1' } as any];
                    paymentMethods.findAll.mockResolvedValue(records);

                    const result = await useCase.list();

                    expect(result).toEqual(records);
                });
            });
        });
    });
});
