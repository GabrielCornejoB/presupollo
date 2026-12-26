import { eq } from 'drizzle-orm';

import type { Database } from '../database/database.ts';
import { category } from '../schema/category.table.ts';
import { SyncTableDrizzleDao } from './sync-table.drizzle-dao.ts';

export class CategoryDrizzleDao extends SyncTableDrizzleDao<typeof category> {
    constructor() {
        super(category);
    }

    existsByNameKey(db: Database, nameKey: string): boolean {
        const condition = this.notDeleted(eq(category.nameKey, nameKey));
        return db.select().from(category).where(condition).get() !== undefined;
    }
}
