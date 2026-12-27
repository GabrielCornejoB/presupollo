import { and, eq, isNull, sql, type SQL } from 'drizzle-orm';
import type { SQLiteColumn, SQLiteTable } from 'drizzle-orm/sqlite-core';

import type { Database } from '../database/database.ts';
import { nowUtc } from '../schema/columns.ts';

type SyncTable = SQLiteTable & {
    id: SQLiteColumn;
    deletedAt: SQLiteColumn;
    version: SQLiteColumn;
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

    existsByIdIncludingDeleted(db: Database, id: string): boolean {
        const condition = eq(this.table.id, id);
        return db.select().from(this.table).where(condition).get() !== undefined;
    }

    insert(db: Database, row: Table['$inferInsert']): Table['$inferSelect'] {
        return db.insert(this.table).values(row).returning().get();
    }

    update(
        db: Database,
        id: string,
        changes: Partial<Table['$inferInsert']> & { updatedAt?: never; version?: never },
    ): Table['$inferSelect'] | undefined {
        return db
            .update(this.table)
            .set({ ...changes, updatedAt: nowUtc(), version: sql`${this.table.version} + 1` })
            .where(this.notDeleted(eq(this.table.id, id)))
            .returning()
            .get();
    }

    softDelete(db: Database, id: string): boolean {
        const changes = { deletedAt: nowUtc() };
        return this.update(db, id, changes) !== undefined;
    }

    protected notDeleted(condition?: SQL): SQL | undefined {
        return and(isNull(this.table.deletedAt), condition);
    }
}
