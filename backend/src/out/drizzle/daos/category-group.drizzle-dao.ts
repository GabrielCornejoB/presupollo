import { asc, eq } from 'drizzle-orm';

import type { Database } from '../database/database.ts';
import type { CategoryGroupEntity } from '../entities/category-group.entity.ts';
import { categoryGroup } from '../schema/category-group.table.ts';
import { SyncTableDrizzleDao } from './sync-table.drizzle-dao.ts';

export class CategoryGroupDrizzleDao extends SyncTableDrizzleDao<typeof categoryGroup> {
    constructor() {
        super(categoryGroup);
    }

    override findAll(db: Database): CategoryGroupEntity[] {
        return db
            .select()
            .from(categoryGroup)
            .where(this.notDeleted())
            .orderBy(
                asc(categoryGroup.isSystem),
                asc(categoryGroup.createdAt),
                asc(categoryGroup.id),
            )
            .all();
    }

    findByNameKey(db: Database, nameKey: string): CategoryGroupEntity | undefined {
        const condition = this.notDeleted(eq(categoryGroup.nameKey, nameKey));
        return db.select().from(categoryGroup).where(condition).get();
    }
}
