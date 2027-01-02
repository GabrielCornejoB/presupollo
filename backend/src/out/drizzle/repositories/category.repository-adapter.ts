import type { Category } from '#domain/models/category.model.ts';
import type {
    CategoryChanges,
    CategoryRepository,
    NewCategory,
} from '#domain/ports/category.repository.ts';

import type { CategoryDrizzleDao } from '../daos/category.drizzle-dao.ts';
import type { TransactionDrizzleDao } from '../daos/transaction.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import type { CategoryDrizzleMapper } from '../mappers/category.mapper.ts';

export class CategoryRepositoryAdapter implements CategoryRepository {
    private readonly db: Database;
    private readonly dao: CategoryDrizzleDao;
    private readonly transactionDao: TransactionDrizzleDao;
    private readonly mapper: CategoryDrizzleMapper;

    constructor(
        db: Database,
        dao: CategoryDrizzleDao,
        transactionDao: TransactionDrizzleDao,
        mapper: CategoryDrizzleMapper,
    ) {
        this.db = db;
        this.dao = dao;
        this.transactionDao = transactionDao;
        this.mapper = mapper;
    }

    findAll(): Promise<Category[]> {
        return Promise.try(() =>
            this.dao.findAll(this.db).map((entity) => this.mapper.toDomain(entity)),
        );
    }

    findById(id: string): Promise<Category | null> {
        return Promise.try(() => {
            const entity = this.dao.findById(this.db, id);
            return entity ? this.mapper.toDomain(entity) : null;
        });
    }

    isIdTaken(id: string): Promise<boolean> {
        return Promise.try(() => this.dao.existsByIdIncludingDeleted(this.db, id));
    }

    findByNameKey(nameKey: string): Promise<Category | null> {
        return Promise.try(() => {
            const entity = this.dao.findByNameKey(this.db, nameKey);
            return entity ? this.mapper.toDomain(entity) : null;
        });
    }

    countByGroup(groupId: string): Promise<number> {
        return Promise.try(() => this.dao.countByGroup(this.db, groupId));
    }

    create(data: NewCategory): Promise<Category> {
        return Promise.try(() => this.mapper.toDomain(this.dao.insert(this.db, data)));
    }

    update(id: string, changes: CategoryChanges): Promise<Category | null> {
        return Promise.try(() => {
            const entity = this.dao.update(this.db, id, changes);
            return entity ? this.mapper.toDomain(entity) : null;
        });
    }

    deleteMovingTransactions(id: string, targetCategoryId: string): Promise<boolean> {
        return Promise.try(() =>
            this.db.transaction((tx) => {
                this.transactionDao.moveToCategory(tx, id, targetCategoryId);
                return this.dao.softDelete(tx, id);
            }),
        );
    }
}
