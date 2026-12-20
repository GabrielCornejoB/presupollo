import type { AppInfoDrizzleDao } from '../daos/app-info.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import { appInfoSeed } from './app-info.seed.ts';

// Built-in rows have fixed ids and are only inserted when missing, so seeding can run again safely.
export class DrizzleSeeder {
    private readonly db: Database;
    private readonly appInfo: AppInfoDrizzleDao;

    constructor(db: Database, appInfo: AppInfoDrizzleDao) {
        this.db = db;
        this.appInfo = appInfo;
    }

    seed(): void {
        this.db.transaction((tx) => {
            this.appInfo.insertIfMissing(tx, appInfoSeed);
        });
    }
}
