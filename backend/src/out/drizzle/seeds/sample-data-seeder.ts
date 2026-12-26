import type { NameKeyService } from '#domain/services/name-key.service.ts';

import type { CategoryGroupDrizzleDao } from '../daos/category-group.drizzle-dao.ts';
import type { CategoryDrizzleDao } from '../daos/category.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import { sampleCategories, sampleCategoryGroups } from './sample-data.seed.ts';

/** Rows have fixed ids and are only inserted when missing, so loading them again keeps every edit. */
export class SampleDataSeeder {
    private readonly db: Database;
    private readonly groups: CategoryGroupDrizzleDao;
    private readonly categories: CategoryDrizzleDao;
    private readonly nameKeys: NameKeyService;

    constructor(
        db: Database,
        groups: CategoryGroupDrizzleDao,
        categories: CategoryDrizzleDao,
        nameKeys: NameKeyService,
    ) {
        this.db = db;
        this.groups = groups;
        this.categories = categories;
        this.nameKeys = nameKeys;
    }

    seed(): void {
        this.db.transaction((tx) => {
            for (const group of sampleCategoryGroups) {
                const nameKey = this.nameKeys.toKey(group.name);
                this.groups.insertIfMissing(tx, { ...group, nameKey });
            }
            for (const category of sampleCategories) {
                // The group is missing if I deleted it, or if its name was already taken.
                if (!this.groups.findById(tx, category.groupId)) continue;
                const nameKey = this.nameKeys.toKey(category.name);
                this.categories.insertIfMissing(tx, { ...category, nameKey });
            }
        });
    }
}
