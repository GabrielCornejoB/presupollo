import type { PaymentMethod } from '#domain/models/payment-method.model.ts';

import type { components } from '../api/schema.d.ts';

type PaymentMethodResponse = components['schemas']['PaymentMethod'];

export class PaymentMethodHttpMapper {
    toResponse(paymentMethod: PaymentMethod): PaymentMethodResponse {
        return {
            id: paymentMethod.id,
            name: paymentMethod.name,
            createdAt: paymentMethod.createdAt,
            updatedAt: paymentMethod.updatedAt,
            version: paymentMethod.version,
        };
    }
}
