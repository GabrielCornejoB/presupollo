import { and, desc, eq, gte, inArray, lt, lte, or, type SQL } from 'drizzle-orm';

import type { PageRequest, TransactionFilters } from '#domain/ports/transaction.repository.ts';

import type { Database } from '../database/database.ts';
import type { TransactionEntity } from '../entities/transaction.entity.ts';
import { category } from '../schema/category.table.ts';
import { transaction } from '../schema/transaction.table.ts';
import { SyncTableDrizzleDao } from './sync-table.drizzle-dao.ts';

export class TransactionDrizzleDao extends SyncTableDrizzleDao<typeof transaction> {
    constructor() {
        super(transaction);
    }

    findPage(
        db: Database,
        { dateFrom, dateTo, categoryIds, groupIds }: TransactionFilters,
        { size, after }: PageRequest,
    ): TransactionEntity[] {
        const condition = this.notDeleted(
            and(
                dateFrom ? gte(transaction.date, dateFrom) : undefined,
                dateTo ? lte(transaction.date, dateTo) : undefined,
                this.inAnyOf(db, categoryIds, groupIds),
                after
                    ? or(
                          lt(transaction.date, after.date),
                          and(eq(transaction.date, after.date), lt(transaction.id, after.id)),
                      )
                    : undefined,
            ),
        );
        return db
            .select()
            .from(transaction)
            .where(condition)
            .orderBy(desc(transaction.date), desc(transaction.id))
            .limit(size)
            .all();
    }

    countByCategory(db: Database, categoryId: string): number {
        return this.countWhere(db, eq(transaction.categoryId, categoryId));
    }

    moveToCategory(db: Database, fromId: string, toId: string): void {
        this.updateWhere(db, eq(transaction.categoryId, fromId), { categoryId: toId }).run();
    }

    private inAnyOf(db: Database, categoryIds?: string[], groupIds?: string[]): SQL | undefined {
        const inGroups =
            groupIds &&
            db
                .select({ id: category.id })
                .from(category)
                .where(inArray(category.groupId, groupIds));
        return or(
            categoryIds ? inArray(transaction.categoryId, categoryIds) : undefined,
            inGroups ? inArray(transaction.categoryId, inGroups) : undefined,
        );
    }
}
