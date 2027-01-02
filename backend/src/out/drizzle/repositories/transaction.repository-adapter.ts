import type { Transaction } from '#domain/models/transaction.model.ts';
import type {
    NewTransaction,
    PageRequest,
    TransactionChanges,
    TransactionFilters,
    TransactionPage,
    TransactionRepository,
} from '#domain/ports/transaction.repository.ts';

import type { TransactionDrizzleDao } from '../daos/transaction.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import type { TransactionDrizzleMapper } from '../mappers/transaction.mapper.ts';

export class TransactionRepositoryAdapter implements TransactionRepository {
    private readonly db: Database;
    private readonly dao: TransactionDrizzleDao;
    private readonly mapper: TransactionDrizzleMapper;

    constructor(db: Database, dao: TransactionDrizzleDao, mapper: TransactionDrizzleMapper) {
        this.db = db;
        this.dao = dao;
        this.mapper = mapper;
    }

    findPage(filters: TransactionFilters, { size, after }: PageRequest): Promise<TransactionPage> {
        return Promise.try(() => {
            // One row more than asked for tells whether there is a next page.
            const rows = this.dao.findPage(this.db, filters, { size: size + 1, after });
            const items = rows.slice(0, size).map((entity) => this.mapper.toDomain(entity));
            const last = rows.length > size ? items.at(-1) : undefined;
            return { items, next: last ? { date: last.date, id: last.id } : null };
        });
    }

    findById(id: string): Promise<Transaction | null> {
        return Promise.try(() => {
            const entity = this.dao.findById(this.db, id);
            return entity ? this.mapper.toDomain(entity) : null;
        });
    }

    isIdTaken(id: string): Promise<boolean> {
        return Promise.try(() => this.dao.existsByIdIncludingDeleted(this.db, id));
    }

    countByCategory(categoryId: string): Promise<number> {
        return Promise.try(() => this.dao.countByCategory(this.db, categoryId));
    }

    create(data: NewTransaction): Promise<Transaction> {
        return Promise.try(() =>
            this.mapper.toDomain(this.dao.insert(this.db, this.mapper.toRow(data))),
        );
    }

    update(id: string, changes: TransactionChanges): Promise<Transaction | null> {
        return Promise.try(() => {
            const entity = this.dao.update(this.db, id, this.mapper.toRowChanges(changes));
            return entity ? this.mapper.toDomain(entity) : null;
        });
    }

    delete(id: string): Promise<boolean> {
        return Promise.try(() => this.dao.softDelete(this.db, id));
    }
}
