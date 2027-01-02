import { beforeEach, describe, expect, it } from 'vitest';

import type { CategoryGroupEntity } from '#out/drizzle/entities/category-group.entity.ts';
import { CategoryGroupDrizzleMapper } from '#out/drizzle/mappers/category-group.mapper.ts';

describe('CategoryGroupDrizzleMapper', () => {
    let mapper: CategoryGroupDrizzleMapper;

    beforeEach(() => {
        mapper = new CategoryGroupDrizzleMapper();
    });

    describe('toDomain', () => {
        describe('GIVEN an entity', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns the model without its name key and deletion date', () => {
                    const entity: CategoryGroupEntity = {
                        id: 'a',
                        name: 'Food',
                        color: 'red',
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
                        name: 'Food',
                        color: 'red',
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
