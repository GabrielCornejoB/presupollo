import { and, eq, isNull, type SQL } from 'drizzle-orm';
import type { SQLiteColumn, SQLiteTable } from 'drizzle-orm/sqlite-core';

import type { Database } from '../database/database.ts';

type SyncTable = SQLiteTable & {
    id: SQLiteColumn;
    deletedAt: SQLiteColumn;
};

// NFR-4: reads exclude soft-deleted rows by default; a read that includes them must say so in its name.
export abstract class SyncTableDrizzleDao<Table extends SyncTable> {
    protected readonly table: Table;

    constructor(table: Table) {
        this.table = table;
    }

    findAll(db: Database): Table['$inferSelect'][] {
        return db.select().from(this.table).where(this.notDeleted()).all();
    }

    findById(db: Database, id: string): Table['$inferSelect'] | undefined {
        return db
            .select()
            .from(this.table)
            .where(this.notDeleted(eq(this.table.id, id)))
            .get();
    }

    insertIfMissing(db: Database, row: Table['$inferInsert']): void {
        db.insert(this.table).values(row).onConflictDoNothing().run();
    }

    protected notDeleted(condition?: SQL): SQL | undefined {
        return and(isNull(this.table.deletedAt), condition);
    }
}
