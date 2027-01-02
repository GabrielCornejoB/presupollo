import type { PaymentMethod } from '#domain/models/payment-method.model.ts';
import type { PaymentMethodRepository } from '#domain/ports/payment-method.repository.ts';

import type { PaymentMethodDrizzleDao } from '../daos/payment-method.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import type { PaymentMethodDrizzleMapper } from '../mappers/payment-method.mapper.ts';

export class PaymentMethodRepositoryAdapter implements PaymentMethodRepository {
    private readonly db: Database;
    private readonly dao: PaymentMethodDrizzleDao;
    private readonly mapper: PaymentMethodDrizzleMapper;

    constructor(db: Database, dao: PaymentMethodDrizzleDao, mapper: PaymentMethodDrizzleMapper) {
        this.db = db;
        this.dao = dao;
        this.mapper = mapper;
    }

    findAll(): Promise<PaymentMethod[]> {
        return Promise.try(() =>
            this.dao.findAll(this.db).map((entity) => this.mapper.toDomain(entity)),
        );
    }

    findById(id: string): Promise<PaymentMethod | null> {
        return Promise.try(() => {
            const entity = this.dao.findById(this.db, id);
            return entity ? this.mapper.toDomain(entity) : null;
        });
    }
}
