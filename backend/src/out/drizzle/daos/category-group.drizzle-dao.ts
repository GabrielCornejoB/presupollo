import { eq } from 'drizzle-orm';

import type { Database } from '../database/database.ts';
import { categoryGroup } from '../schema/category-group.table.ts';
import { SyncTableDrizzleDao } from './sync-table.drizzle-dao.ts';

export class CategoryGroupDrizzleDao extends SyncTableDrizzleDao<typeof categoryGroup> {
    constructor() {
        super(categoryGroup);
    }

    existsByNameKey(db: Database, nameKey: string): boolean {
        const condition = this.notDeleted(eq(categoryGroup.nameKey, nameKey));
        return db.select().from(categoryGroup).where(condition).get() !== undefined;
    }
}
