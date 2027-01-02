import { beforeEach, describe, expect, it } from 'vitest';

import type { CategoryGroup } from '#domain/models/category-group.model.ts';
import { CategoryGroupHttpMapper } from '#in/http/mappers/category-group.mapper.ts';

describe('CategoryGroupHttpMapper', () => {
    let mapper: CategoryGroupHttpMapper;

    beforeEach(() => {
        mapper = new CategoryGroupHttpMapper();
    });

    describe('toResponse', () => {
        describe('GIVEN a record with a field the contract does not have', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns only the fields of the contract', () => {
                    const record: CategoryGroup = {
                        id: 'a',
                        name: 'Food',
                        color: 'red',
                        isSystem: false,
                        createdAt: '2026-12-26T10:00:00.000Z',
                        updatedAt: '2026-12-26T11:00:00.000Z',
                        version: 2,
                    };

                    const response = mapper.toResponse({
                        ...record,
                        nameKey: 'food',
                    } as CategoryGroup);

                    expect(response).toEqual(record);
                });
            });
        });
    });
});
