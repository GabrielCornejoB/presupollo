import type { PaymentMethod } from '../models/payment-method.model.ts';
import type { PaymentMethodRepository } from '../ports/payment-method.repository.ts';

export class PaymentMethodUseCase {
    private readonly paymentMethods: PaymentMethodRepository;

    constructor(paymentMethods: PaymentMethodRepository) {
        this.paymentMethods = paymentMethods;
    }

    list(): Promise<PaymentMethod[]> {
        return this.paymentMethods.findAll();
    }
}
