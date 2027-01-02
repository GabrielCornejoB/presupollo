import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { NameKeyService } from '#domain/services/name-key.service.ts';
import type { CategoryGroupDrizzleDao } from '#out/drizzle/daos/category-group.drizzle-dao.ts';
import type { CategoryDrizzleDao } from '#out/drizzle/daos/category.drizzle-dao.ts';
import type { TransactionDrizzleDao } from '#out/drizzle/daos/transaction.drizzle-dao.ts';
import type { Database } from '#out/drizzle/database/database.ts';
import type { CategoryGroupEntity } from '#out/drizzle/entities/category-group.entity.ts';
import { MAIN_ACCOUNT_ID } from '#out/drizzle/seeds/payment-method.seed.ts';
import { SampleDataSeeder } from '#out/drizzle/seeds/sample-data-seeder.ts';

vi.mock('#out/drizzle/seeds/sample-data.seed.ts', () => ({
    sampleCategoryGroups: [{ id: 'g1', name: 'Food', color: 'red' }],
    sampleCategories: [
        { id: 'c1', groupId: 'g1', name: 'Groceries', icon: 'tag' },
        { id: 'c2', groupId: 'g2', name: 'Fuel', icon: 'fuel' },
    ],
    sampleExpenses: [
        { id: 't1', daysAgo: 2, categoryId: 'c1', amountMinor: 500, description: 'Lunch' },
        { id: 't2', daysAgo: 0, categoryId: 'c2', amountMinor: 700, description: null },
    ],
}));

describe('SampleDataSeeder', () => {
    let tx: Database;
    let db: Mocked<Database>;
    let groups: Mocked<CategoryGroupDrizzleDao>;
    let categories: Mocked<CategoryDrizzleDao>;
    let transactions: Mocked<TransactionDrizzleDao>;
    let nameKeys: Mocked<NameKeyService>;
    let seeder: SampleDataSeeder;

    beforeEach(() => {
        tx = {} as any;
        db = { transaction: vi.fn((run: (tx: Database) => void) => run(tx)) } as any;
        groups = { insertIfMissing: vi.fn(), findById: vi.fn() } as any;
        categories = { insertIfMissing: vi.fn(), findById: vi.fn() } as any;
        transactions = { insertIfMissing: vi.fn() } as any;
        nameKeys = { toKey: vi.fn() } as any;
        nameKeys.toKey.mockImplementation((name) => `key of ${name}`);
        seeder = new SampleDataSeeder(db, groups, categories, transactions, nameKeys);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('seed', () => {
        describe('GIVEN a category whose group is live AND one whose group is not', () => {
            describe('WHEN seeding', () => {
                it('THEN inserts in one transaction the missing groups AND only the first category', () => {
                    const liveGroup: CategoryGroupEntity = { id: 'g1' } as any;
                    groups.findById.mockImplementation((_db, id) =>
                        id === 'g1' ? liveGroup : undefined,
                    );

                    seeder.seed();

                    expect(db.transaction).toHaveBeenCalledOnce();
                    expect(groups.insertIfMissing).toHaveBeenCalledExactlyOnceWith(tx, {
                        id: 'g1',
                        name: 'Food',
                        nameKey: 'key of Food',
                        color: 'red',
                    });
                    expect(categories.insertIfMissing).toHaveBeenCalledExactlyOnceWith(tx, {
                        id: 'c1',
                        groupId: 'g1',
                        name: 'Groceries',
                        nameKey: 'key of Groceries',
                        icon: 'tag',
                    });
                });
            });
        });

        describe('GIVEN an expense whose category is live AND one whose category is not', () => {
            describe('WHEN seeding', () => {
                it('THEN inserts only the first, dated that many days before today', () => {
                    vi.useFakeTimers({ now: new Date('2026-03-01T12:00:00.000Z') });
                    categories.findById.mockImplementation((_db, id) =>
                        id === 'c1' ? ({ id } as any) : undefined,
                    );

                    seeder.seed();

                    expect(transactions.insertIfMissing).toHaveBeenCalledExactlyOnceWith(tx, {
                        id: 't1',
                        date: '2026-02-27',
                        amountMinor: 500,
                        currency: 'COP',
                        categoryId: 'c1',
                        paymentMethodId: MAIN_ACCOUNT_ID,
                        description: 'Lunch',
                    });
                });
            });
        });
    });
});
