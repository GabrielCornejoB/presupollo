import { searchCategories } from '#features/expenses/search-categories.ts';
import { describe, expect, it } from 'vitest';

describe('searchCategories', () => {
    describe('GIVEN a name with an accent in one of two groups', () => {
        describe('WHEN searching without it, in capitals', () => {
            it('THEN returns the match under its group AND drops the other group', () => {
                const groups = [{ id: 'g1' }, { id: 'g2' }] as any;
                const categories = [
                    { groupId: 'g1', name: 'Café' },
                    { groupId: 'g2', name: 'Rent' },
                ] as any;

                const found = searchCategories(groups, categories, 'CAFE');

                expect(found).toEqual([{ group: groups[0], categories: [categories[0]] }]);
            });
        });
    });
});
