import type { Request, Response } from 'express';

import type { PaymentMethodUseCase } from '#domain/use-cases/payment-method.use-case.ts';

import type { components } from '../api/schema.d.ts';
import type { PaymentMethodHttpMapper } from '../mappers/payment-method.mapper.ts';

type ListResponse = components['schemas']['PaymentMethodList'];

export class PaymentMethodHandler {
    private readonly paymentMethods: PaymentMethodUseCase;
    private readonly mapper: PaymentMethodHttpMapper;

    constructor(paymentMethods: PaymentMethodUseCase, mapper: PaymentMethodHttpMapper) {
        this.paymentMethods = paymentMethods;
        this.mapper = mapper;
    }

    list = async (_req: Request, res: Response) => {
        const paymentMethods = await this.paymentMethods.list();
        const body: ListResponse = {
            items: paymentMethods.map((paymentMethod) => this.mapper.toResponse(paymentMethod)),
        };
        res.json(body);
    };
}
