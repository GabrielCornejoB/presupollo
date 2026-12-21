import type { AppInfo } from '#domain/models/app-info.model.ts';

import type { AppInfoEntity } from '../entities/app-info.entity.ts';

export class AppInfoDrizzleMapper {
    toDomain(entity: AppInfoEntity): AppInfo {
        return { id: entity.id, name: entity.name, appVersion: entity.appVersion };
    }
}
