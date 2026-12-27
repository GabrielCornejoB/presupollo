import type { PaymentMethod } from '../models/payment-method.model.ts';

export interface PaymentMethodRepository {
    findAll(): Promise<PaymentMethod[]>;
    findById(id: string): Promise<PaymentMethod | null>;
}
