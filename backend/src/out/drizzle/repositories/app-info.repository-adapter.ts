import type { AppInfo } from '#domain/models/app-info.model.ts';
import type { AppInfoRepository } from '#domain/ports/app-info.repository.ts';

import type { AppInfoDrizzleDao } from '../daos/app-info.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import { APP_INFO_ID } from '../seeds/app-info.seed.ts';

export class AppInfoRepositoryAdapter implements AppInfoRepository {
    private readonly db: Database;
    private readonly dao: AppInfoDrizzleDao;

    constructor(db: Database, dao: AppInfoDrizzleDao) {
        this.db = db;
        this.dao = dao;
    }

    find(): Promise<AppInfo | null> {
        return Promise.try(() => {
            const entity = this.dao.findById(this.db, APP_INFO_ID);
            if (!entity) return null;
            return { id: entity.id, name: entity.name, appVersion: entity.appVersion };
        });
    }
}
