import { beforeEach, describe, expect, it } from 'vitest';

import type { Category } from '#domain/models/category.model.ts';
import { CategoryHttpMapper } from '#in/http/mappers/category.mapper.ts';

describe('CategoryHttpMapper', () => {
    let mapper: CategoryHttpMapper;

    beforeEach(() => {
        mapper = new CategoryHttpMapper();
    });

    describe('toResponse', () => {
        describe('GIVEN a record with a field the contract does not have', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns only the fields of the contract', () => {
                    const record: Category = {
                        id: 'a',
                        groupId: 'g1',
                        name: 'Food',
                        icon: 'tag',
                        isSystem: false,
                        createdAt: '2026-12-26T10:00:00.000Z',
                        updatedAt: '2026-12-26T11:00:00.000Z',
                        version: 2,
                    };

                    const response = mapper.toResponse({ ...record, nameKey: 'food' } as Category);

                    expect(response).toEqual(record);
                });
            });
        });
    });
});
