import { eq } from 'drizzle-orm';

import type { Database } from '../database/database.ts';
import type { CategoryEntity } from '../entities/category.entity.ts';
import { category } from '../schema/category.table.ts';
import { SyncTableDrizzleDao } from './sync-table.drizzle-dao.ts';

export class CategoryDrizzleDao extends SyncTableDrizzleDao<typeof category> {
    constructor() {
        super(category);
    }

    findByNameKey(db: Database, nameKey: string): CategoryEntity | undefined {
        const condition = this.notDeleted(eq(category.nameKey, nameKey));
        return db.select().from(category).where(condition).get();
    }
}
