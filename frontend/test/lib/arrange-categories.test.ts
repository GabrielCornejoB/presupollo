import type { components } from '#api/schema.d.ts';
import { arrangeCategories } from '#lib/arrange-categories.ts';
import type { BuiltInNames } from '#lib/arrange-categories.ts';
import { beforeEach, describe, expect, it } from 'vitest';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

describe('arrangeCategories', () => {
    let builtInNames: BuiltInNames;
    let ungrouped: CategoryGroup;
    let uncategorized: Category;

    beforeEach(() => {
        builtInNames = { ungrouped: 'Sin grupo', uncategorized: 'Sin categoría' };
        ungrouped = { id: 'g0', name: 'Ungrouped', isSystem: true } as any;
        uncategorized = { id: 'c0', groupId: 'g0', name: 'Uncategorized', isSystem: true } as any;
    });

    describe('GIVEN groups in any order AND a name that sorts after Ungrouped', () => {
        describe('WHEN arranging them', () => {
            it('THEN sorts them by name, accents included, with Ungrouped last', () => {
                const groups: CategoryGroup[] = [
                    ungrouped,
                    { id: 'g1', name: 'Viajes', isSystem: false } as any,
                    { id: 'g2', name: 'Útiles', isSystem: false } as any,
                    { id: 'g3', name: 'hogar', isSystem: false } as any,
                ];

                const arranged = arrangeCategories(groups, [], builtInNames, 'es');

                expect(arranged.map(({ group }) => group.name)).toEqual([
                    'hogar',
                    'Útiles',
                    'Viajes',
                    'Sin grupo',
                ]);
            });
        });
    });

    describe('GIVEN categories of several groups', () => {
        describe('WHEN arranging them', () => {
            it('THEN puts each in its group, sorted by the name shown', () => {
                const groups: CategoryGroup[] = [
                    ungrouped,
                    { id: 'g1', name: 'Hogar', isSystem: false } as any,
                ];
                const categories: Category[] = [
                    { id: 'c1', groupId: 'g0', name: 'Tarjetas', isSystem: false } as any,
                    uncategorized,
                    { id: 'c2', groupId: 'g1', name: 'Servicios', isSystem: false } as any,
                    { id: 'c3', groupId: 'g1', name: 'Mercado', isSystem: false } as any,
                ];

                const arranged = arrangeCategories(groups, categories, builtInNames, 'es');

                expect(arranged.map((entry) => entry.categories.map(({ name }) => name))).toEqual([
                    ['Mercado', 'Servicios'],
                    ['Sin categoría', 'Tarjetas'],
                ]);
            });
        });
    });

    describe('GIVEN a group without categories', () => {
        describe('WHEN arranging it', () => {
            it('THEN keeps it with an empty list', () => {
                const group: CategoryGroup = { id: 'g1', name: 'Viajes', isSystem: false } as any;

                const arranged = arrangeCategories([group], [], builtInNames, 'es');

                expect(arranged).toEqual([{ group, categories: [] }]);
            });
        });
    });
});
