import type { AppInfoDrizzleDao } from '../daos/app-info.drizzle-dao.ts';
import type { CategoryGroupDrizzleDao } from '../daos/category-group.drizzle-dao.ts';
import type { CategoryDrizzleDao } from '../daos/category.drizzle-dao.ts';
import type { PaymentMethodDrizzleDao } from '../daos/payment-method.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import { appInfoSeed } from './app-info.seed.ts';
import { ungroupedSeed } from './category-group.seed.ts';
import { uncategorizedSeed } from './category.seed.ts';
import { mainAccountSeed } from './payment-method.seed.ts';

/**
 * Built-in rows and the default account have fixed ids and are only inserted when missing, so seeding
 * can run again safely.
 */
export class DrizzleSeeder {
    private readonly db: Database;
    private readonly appInfo: AppInfoDrizzleDao;
    private readonly groups: CategoryGroupDrizzleDao;
    private readonly categories: CategoryDrizzleDao;
    private readonly paymentMethods: PaymentMethodDrizzleDao;

    constructor(
        db: Database,
        appInfo: AppInfoDrizzleDao,
        groups: CategoryGroupDrizzleDao,
        categories: CategoryDrizzleDao,
        paymentMethods: PaymentMethodDrizzleDao,
    ) {
        this.db = db;
        this.appInfo = appInfo;
        this.groups = groups;
        this.categories = categories;
        this.paymentMethods = paymentMethods;
    }

    seed(): void {
        this.db.transaction((tx) => {
            this.appInfo.insertIfMissing(tx, appInfoSeed);
            this.groups.insertIfMissing(tx, ungroupedSeed);
            this.categories.insertIfMissing(tx, uncategorizedSeed);
            this.paymentMethods.insertIfMissing(tx, mainAccountSeed);
        });
    }
}
