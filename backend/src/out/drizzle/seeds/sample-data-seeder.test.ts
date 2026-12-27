import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { NameKeyService } from '#domain/services/name-key.service.ts';

import type { CategoryGroupDrizzleDao } from '../daos/category-group.drizzle-dao.ts';
import type { CategoryDrizzleDao } from '../daos/category.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import type { CategoryGroupEntity } from '../entities/category-group.entity.ts';
import { SampleDataSeeder } from './sample-data-seeder.ts';

vi.mock('./sample-data.seed.ts', () => ({
    sampleCategoryGroups: [{ id: 'g1', name: 'Food', color: 'red' }],
    sampleCategories: [
        { id: 'c1', groupId: 'g1', name: 'Groceries', icon: 'tag' },
        { id: 'c2', groupId: 'g2', name: 'Fuel', icon: 'fuel' },
    ],
}));

describe('SampleDataSeeder', () => {
    let tx: Database;
    let db: Mocked<Database>;
    let groups: Mocked<CategoryGroupDrizzleDao>;
    let categories: Mocked<CategoryDrizzleDao>;
    let nameKeys: Mocked<NameKeyService>;
    let seeder: SampleDataSeeder;

    beforeEach(() => {
        tx = {} as any;
        db = { transaction: vi.fn((run: (tx: Database) => void) => run(tx)) } as any;
        groups = { insertIfMissing: vi.fn(), findById: vi.fn() } as any;
        categories = { insertIfMissing: vi.fn() } as any;
        nameKeys = { toKey: vi.fn() } as any;
        nameKeys.toKey.mockImplementation((name) => `key of ${name}`);
        seeder = new SampleDataSeeder(db, groups, categories, nameKeys);
    });

    describe('seed', () => {
        describe('GIVEN a category whose group is live AND one whose group is not', () => {
            describe('WHEN seeding', () => {
                it('THEN inserts in one transaction the missing groups AND only the first category', () => {
                    const liveGroup: CategoryGroupEntity = { id: 'g1' } as any;
                    groups.findById.mockImplementation((_db, id) =>
                        id === 'g1' ? liveGroup : undefined,
                    );

                    seeder.seed();

                    expect(db.transaction).toHaveBeenCalledOnce();
                    expect(groups.insertIfMissing).toHaveBeenCalledExactlyOnceWith(tx, {
                        id: 'g1',
                        name: 'Food',
                        nameKey: 'key of Food',
                        color: 'red',
                    });
                    expect(categories.insertIfMissing).toHaveBeenCalledExactlyOnceWith(tx, {
                        id: 'c1',
                        groupId: 'g1',
                        name: 'Groceries',
                        nameKey: 'key of Groceries',
                        icon: 'tag',
                    });
                });
            });
        });
    });
});
