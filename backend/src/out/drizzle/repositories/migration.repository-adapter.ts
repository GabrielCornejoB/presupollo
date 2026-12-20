import type { MigrationRepository } from '#domain/ports/migration.repository.ts';

import type { DrizzleMigrator } from '../database/drizzle-migrator.ts';

export class MigrationRepositoryAdapter implements MigrationRepository {
    private readonly migrator: DrizzleMigrator;

    constructor(migrator: DrizzleMigrator) {
        this.migrator = migrator;
    }

    countPending(): Promise<number> {
        return Promise.try(() => this.migrator.pendingMigrationCount());
    }
}
