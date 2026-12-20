import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { readMigrationFiles } from 'drizzle-orm/migrator';

import type { MigrationDrizzleDao } from '../daos/migration.drizzle-dao.ts';

export class DrizzleMigrator {
    private readonly db: BetterSQLite3Database;
    private readonly dao: MigrationDrizzleDao;
    private readonly folder: string;

    constructor(db: BetterSQLite3Database, dao: MigrationDrizzleDao, folder: string) {
        this.db = db;
        this.dao = dao;
        this.folder = folder;
    }

    migrate(): void {
        migrate(this.db, { migrationsFolder: this.folder });
    }

    // Same rule as Drizzle's migrate(): a migration is pending when it is newer than the last applied one.
    pendingMigrationCount(): number {
        const lastAppliedAt = this.dao.lastAppliedAt(this.db) ?? -Infinity;
        return readMigrationFiles({ migrationsFolder: this.folder }).filter(
            (migration) => migration.folderMillis > lastAppliedAt,
        ).length;
    }
}
