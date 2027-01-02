import { beforeEach, describe, expect, it } from 'vitest';

import type { CategoryEntity } from '#out/drizzle/entities/category.entity.ts';
import { CategoryDrizzleMapper } from '#out/drizzle/mappers/category.mapper.ts';

describe('CategoryDrizzleMapper', () => {
    let mapper: CategoryDrizzleMapper;

    beforeEach(() => {
        mapper = new CategoryDrizzleMapper();
    });

    describe('toDomain', () => {
        describe('GIVEN an entity', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns the model without its name key and deletion date', () => {
                    const entity: CategoryEntity = {
                        id: 'a',
                        groupId: 'g1',
                        name: 'Food',
                        icon: 'tag',
                        isSystem: false,
                        createdAt: '2026-12-26T10:00:00.000Z',
                        updatedAt: '2026-12-26T11:00:00.000Z',
                        version: 2,
                        nameKey: 'food',
                        deletedAt: null,
                    };

                    const model = mapper.toDomain(entity);

                    expect(model).toEqual({
                        id: 'a',
                        groupId: 'g1',
                        name: 'Food',
                        icon: 'tag',
                        isSystem: false,
                        createdAt: '2026-12-26T10:00:00.000Z',
                        updatedAt: '2026-12-26T11:00:00.000Z',
                        version: 2,
                    });
                });
            });
        });
    });
});
