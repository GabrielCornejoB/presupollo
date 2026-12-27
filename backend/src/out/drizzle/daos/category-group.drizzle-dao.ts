import { eq } from 'drizzle-orm';

import type { Database } from '../database/database.ts';
import type { CategoryGroupEntity } from '../entities/category-group.entity.ts';
import { categoryGroup } from '../schema/category-group.table.ts';
import { SyncTableDrizzleDao } from './sync-table.drizzle-dao.ts';

export class CategoryGroupDrizzleDao extends SyncTableDrizzleDao<typeof categoryGroup> {
    constructor() {
        super(categoryGroup);
    }

    findByNameKey(db: Database, nameKey: string): CategoryGroupEntity | undefined {
        const condition = this.notDeleted(eq(categoryGroup.nameKey, nameKey));
        return db.select().from(categoryGroup).where(condition).get();
    }
}
