import type { Transaction } from '#domain/models/transaction.model.ts';
import type { NewTransaction, TransactionChanges } from '#domain/ports/transaction.repository.ts';

import type { TransactionEntity } from '../entities/transaction.entity.ts';
import type { transaction } from '../schema/transaction.table.ts';

type Row = Omit<
    typeof transaction.$inferInsert,
    'createdAt' | 'updatedAt' | 'deletedAt' | 'version'
>;

export class TransactionDrizzleMapper {
    toDomain(entity: TransactionEntity): Transaction {
        return {
            id: entity.id,
            date: entity.date,
            amount: { amountMinor: entity.amountMinor, currency: entity.currency },
            categoryId: entity.categoryId,
            paymentMethodId: entity.paymentMethodId,
            description: entity.description,
            createdAt: entity.createdAt,
            updatedAt: entity.updatedAt,
            version: entity.version,
        };
    }

    toRow({ amount, ...data }: NewTransaction): Row {
        return { ...data, amountMinor: amount.amountMinor, currency: amount.currency };
    }

    toRowChanges({ amount, ...changes }: TransactionChanges): Partial<Row> {
        return {
            ...changes,
            ...(amount && { amountMinor: amount.amountMinor, currency: amount.currency }),
        };
    }
}
