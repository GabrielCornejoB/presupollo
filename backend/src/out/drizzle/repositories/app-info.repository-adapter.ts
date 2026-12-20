import type { AppInfo } from '#domain/models/app-info.model.ts';
import type { AppInfoRepository } from '#domain/ports/app-info.repository.ts';

import type { AppInfoDrizzleDao } from '../daos/app-info.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import type { AppInfoDrizzleMapper } from '../mappers/app-info.drizzle-mapper.ts';
import { APP_INFO_ID } from '../seeds/app-info.seed.ts';

export class AppInfoRepositoryAdapter implements AppInfoRepository {
    private readonly db: Database;
    private readonly dao: AppInfoDrizzleDao;
    private readonly mapper: AppInfoDrizzleMapper;

    constructor(db: Database, dao: AppInfoDrizzleDao, mapper: AppInfoDrizzleMapper) {
        this.db = db;
        this.dao = dao;
        this.mapper = mapper;
    }

    find(): Promise<AppInfo | null> {
        return Promise.try(() => {
            const entity = this.dao.findById(this.db, APP_INFO_ID);
            return entity ? this.mapper.toDomain(entity) : null;
        });
    }
}
