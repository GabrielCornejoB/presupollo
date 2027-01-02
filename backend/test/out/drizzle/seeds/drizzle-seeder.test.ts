import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { AppInfoDrizzleDao } from '#out/drizzle/daos/app-info.drizzle-dao.ts';
import type { CategoryGroupDrizzleDao } from '#out/drizzle/daos/category-group.drizzle-dao.ts';
import type { CategoryDrizzleDao } from '#out/drizzle/daos/category.drizzle-dao.ts';
import type { PaymentMethodDrizzleDao } from '#out/drizzle/daos/payment-method.drizzle-dao.ts';
import type { Database } from '#out/drizzle/database/database.ts';
import { appInfoSeed } from '#out/drizzle/seeds/app-info.seed.ts';
import { ungroupedSeed } from '#out/drizzle/seeds/category-group.seed.ts';
import { uncategorizedSeed } from '#out/drizzle/seeds/category.seed.ts';
import { DrizzleSeeder } from '#out/drizzle/seeds/drizzle-seeder.ts';
import { mainAccountSeed } from '#out/drizzle/seeds/payment-method.seed.ts';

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
