import type { NameKeyService } from '#domain/services/name-key.service.ts';

import type { CategoryGroupDrizzleDao } from '../daos/category-group.drizzle-dao.ts';
import type { CategoryDrizzleDao } from '../daos/category.drizzle-dao.ts';
import type { TransactionDrizzleDao } from '../daos/transaction.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import { MAIN_ACCOUNT_ID } from './payment-method.seed.ts';
import { sampleCategories, sampleCategoryGroups, sampleExpenses } from './sample-data.seed.ts';

/** Rows have fixed ids and are only inserted when missing, so loading them again keeps every edit. */
export class SampleDataSeeder {
    private readonly db: Database;
    private readonly groups: CategoryGroupDrizzleDao;
    private readonly categories: CategoryDrizzleDao;
    private readonly transactions: TransactionDrizzleDao;
    private readonly nameKeys: NameKeyService;

    constructor(
        db: Database,
        groups: CategoryGroupDrizzleDao,
        categories: CategoryDrizzleDao,
        transactions: TransactionDrizzleDao,
        nameKeys: NameKeyService,
    ) {
        this.db = db;
        this.groups = groups;
        this.categories = categories;
        this.transactions = transactions;
        this.nameKeys = nameKeys;
    }

    seed(): void {
        this.db.transaction((tx) => {
            for (const group of sampleCategoryGroups) {
                const nameKey = this.nameKeys.toKey(group.name);
                this.groups.insertIfMissing(tx, { ...group, nameKey });
            }
            for (const category of sampleCategories) {
                // The group is missing if I deleted it, or if its name was already taken.
                if (!this.groups.findById(tx, category.groupId)) continue;
                const nameKey = this.nameKeys.toKey(category.name);
                this.categories.insertIfMissing(tx, { ...category, nameKey });
            }
            for (const { daysAgo, ...expense } of sampleExpenses) {
                if (!this.categories.findById(tx, expense.categoryId)) continue;
                this.transactions.insertIfMissing(tx, {
                    ...expense,
                    date: this.toDate(daysAgo),
                    currency: 'COP',
                    paymentMethodId: MAIN_ACCOUNT_ID,
                });
            }
        });
    }

    private toDate(daysAgo: number): string {
        const date = new Date();
        date.setUTCDate(date.getUTCDate() - daysAgo);
        return date.toISOString().slice(0, 10);
    }
}
