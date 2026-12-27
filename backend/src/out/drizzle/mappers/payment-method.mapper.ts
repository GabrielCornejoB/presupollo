import type { PaymentMethod } from '#domain/models/payment-method.model.ts';

import type { PaymentMethodEntity } from '../entities/payment-method.entity.ts';

export class PaymentMethodDrizzleMapper {
    toDomain(entity: PaymentMethodEntity): PaymentMethod {
        return {
            id: entity.id,
            name: entity.name,
            createdAt: entity.createdAt,
            updatedAt: entity.updatedAt,
            version: entity.version,
        };
    }
}
