import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { AppInfoDrizzleDao } from '../daos/app-info.drizzle-dao.ts';
import type { CategoryGroupDrizzleDao } from '../daos/category-group.drizzle-dao.ts';
import type { CategoryDrizzleDao } from '../daos/category.drizzle-dao.ts';
import type { PaymentMethodDrizzleDao } from '../daos/payment-method.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import { appInfoSeed } from './app-info.seed.ts';
import { ungroupedSeed } from './category-group.seed.ts';
import { uncategorizedSeed } from './category.seed.ts';
import { DrizzleSeeder } from './drizzle-seeder.ts';
import { mainAccountSeed } from './payment-method.seed.ts';

describe('DrizzleSeeder', () => {
    let tx: Database;
    let db: Mocked<Database>;
    let appInfo: Mocked<AppInfoDrizzleDao>;
    let groups: Mocked<CategoryGroupDrizzleDao>;
    let categories: Mocked<CategoryDrizzleDao>;
    let paymentMethods: Mocked<PaymentMethodDrizzleDao>;
    let seeder: DrizzleSeeder;

    beforeEach(() => {
        tx = {} as any;
        db = { transaction: vi.fn((run: (tx: Database) => void) => run(tx)) } as any;
        appInfo = { insertIfMissing: vi.fn() } as any;
        groups = { insertIfMissing: vi.fn() } as any;
        categories = { insertIfMissing: vi.fn() } as any;
        paymentMethods = { insertIfMissing: vi.fn() } as any;
        seeder = new DrizzleSeeder(db, appInfo, groups, categories, paymentMethods);
    });

    describe('seed', () => {
        describe('GIVEN any database', () => {
            describe('WHEN seeding', () => {
                it('THEN opens one transaction AND inserts every built-in row AND the account if missing', () => {
                    seeder.seed();

                    expect(db.transaction).toHaveBeenCalledOnce();
                    expect(appInfo.insertIfMissing).toHaveBeenCalledExactlyOnceWith(
                        tx,
                        appInfoSeed,
                    );
                    expect(groups.insertIfMissing).toHaveBeenCalledExactlyOnceWith(
                        tx,
                        ungroupedSeed,
                    );
                    expect(categories.insertIfMissing).toHaveBeenCalledExactlyOnceWith(
                        tx,
                        uncategorizedSeed,
                    );
                    expect(paymentMethods.insertIfMissing).toHaveBeenCalledExactlyOnceWith(
                        tx,
                        mainAccountSeed,
                    );
                });
            });
        });
    });
});
