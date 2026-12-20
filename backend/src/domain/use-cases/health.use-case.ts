import { ServiceUnavailableError } from '../errors/service-unavailable.error.ts';
import type { AppHealth } from '../models/app-health.model.ts';
import type { AppInfoRepository } from '../ports/app-info.repository.ts';
import type { MigrationRepository } from '../ports/migration.repository.ts';

export class HealthUseCase {
    private readonly appInfo: AppInfoRepository;
    private readonly migrations: MigrationRepository;
    private readonly buildVersion: string;

    constructor(appInfo: AppInfoRepository, migrations: MigrationRepository, buildVersion: string) {
        this.appInfo = appInfo;
        this.migrations = migrations;
        this.buildVersion = buildVersion;
    }

    async check(): Promise<AppHealth> {
        const pending = await this.readDatabase(() => this.migrations.countPending());
        if (pending > 0) throw new ServiceUnavailableError('migrations_pending');

        const appInfo = await this.readDatabase(() => this.appInfo.find());
        if (!appInfo) throw new ServiceUnavailableError('app_info_missing');

        return {
            name: appInfo.name,
            appVersion: appInfo.appVersion,
            buildVersion: this.buildVersion,
        };
    }

    private async readDatabase<T>(read: () => Promise<T>): Promise<T> {
        try {
            return await read();
        } catch (cause) {
            throw new ServiceUnavailableError('database_unreachable', { cause });
        }
    }
}
