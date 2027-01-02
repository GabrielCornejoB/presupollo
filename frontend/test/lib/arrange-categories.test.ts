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

    describe('GIVEN categories of several groups AND built-in records', () => {
        describe('WHEN arranging them', () => {
            it('THEN puts each in its group, in the order received, with built-in names translated', () => {
                const groups: CategoryGroup[] = [
                    { id: 'g1', name: 'Viajes', isSystem: false } as any,
                    { id: 'g2', name: 'Hogar', isSystem: false } as any,
                    ungrouped,
                ];
                const categories: Category[] = [
                    { id: 'c1', groupId: 'g0', name: 'Tarjetas', isSystem: false } as any,
                    { id: 'c2', groupId: 'g2', name: 'Servicios', isSystem: false } as any,
                    { id: 'c3', groupId: 'g1', name: 'Hoteles', isSystem: false } as any,
                    { id: 'c4', groupId: 'g2', name: 'Mercado', isSystem: false } as any,
                    uncategorized,
                ];

                const arranged = arrangeCategories(groups, categories, builtInNames);

                expect(
                    arranged.map((entry) => [
                        entry.group.name,
                        entry.categories.map(({ name }) => name),
                    ]),
                ).toEqual([
                    ['Viajes', ['Hoteles']],
                    ['Hogar', ['Servicios', 'Mercado']],
                    ['Sin grupo', ['Tarjetas', 'Sin categoría']],
                ]);
            });
        });
    });

    describe('GIVEN a group without categories', () => {
        describe('WHEN arranging it', () => {
            it('THEN keeps it with an empty list', () => {
                const group: CategoryGroup = { id: 'g1', name: 'Viajes', isSystem: false } as any;

                const arranged = arrangeCategories([group], [], builtInNames);

                expect(arranged).toEqual([{ group, categories: [] }]);
            });
        });
    });
});
