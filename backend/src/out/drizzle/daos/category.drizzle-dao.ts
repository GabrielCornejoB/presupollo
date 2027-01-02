import { asc, eq } from 'drizzle-orm';

import type { Database } from '../database/database.ts';
import type { CategoryEntity } from '../entities/category.entity.ts';
import { category } from '../schema/category.table.ts';
import { SyncTableDrizzleDao } from './sync-table.drizzle-dao.ts';

export class CategoryDrizzleDao extends SyncTableDrizzleDao<typeof category> {
    constructor() {
        super(category);
    }

    override findAll(db: Database): CategoryEntity[] {
        return db
            .select()
            .from(category)
            .where(this.notDeleted())
            .orderBy(asc(category.isSystem), asc(category.createdAt), asc(category.id))
            .all();
    }

    findByNameKey(db: Database, nameKey: string): CategoryEntity | undefined {
        const condition = this.notDeleted(eq(category.nameKey, nameKey));
        return db.select().from(category).where(condition).get();
    }

    countByGroup(db: Database, groupId: string): number {
        return this.countWhere(db, eq(category.groupId, groupId));
    }

    moveToGroup(db: Database, fromId: string, toId: string): void {
        this.updateWhere(db, eq(category.groupId, fromId), { groupId: toId }).run();
    }
}
