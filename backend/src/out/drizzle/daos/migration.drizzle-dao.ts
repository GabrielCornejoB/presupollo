import { sql } from 'drizzle-orm';

import type { Database } from '../database/database.ts';

export class MigrationDrizzleDao {
    lastAppliedAt(db: Database): number | null {
        const table = db.get<{ name: string } | undefined>(
            sql`select name from sqlite_master where type = 'table' and name = '__drizzle_migrations'`,
        );
        if (!table) return null;
        const row = db.get<{ last: number | null }>(
            sql`select max(created_at) as last from __drizzle_migrations`,
        );
        return row.last;
    }
}
