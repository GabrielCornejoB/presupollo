import type { components } from '#api/schema.d.ts';
import { isEditableCategory, isEditableGroup } from '#features/categories/editable.ts';
import { describe, expect, it } from 'vitest';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

describe('isEditableCategory', () => {
    describe('GIVEN one of my categories', () => {
        describe('WHEN checking it', () => {
            it('THEN returns true', () => {
                const category: Category = { icon: 'tag', isSystem: false } as any;

                const isEditable = isEditableCategory(category);

                expect(isEditable).toBe(true);
            });
        });
    });

    describe('GIVEN Uncategorized', () => {
        describe('WHEN checking it', () => {
            it('THEN returns false', () => {
                const category: Category = { icon: 'circle_question_mark', isSystem: true } as any;

                const isEditable = isEditableCategory(category);

                expect(isEditable).toBe(false);
            });
        });
    });
});

describe('isEditableGroup', () => {
    describe('GIVEN one of my groups', () => {
        describe('WHEN checking it', () => {
            it('THEN returns true', () => {
                const group: CategoryGroup = { color: 'red', isSystem: false } as any;

                const isEditable = isEditableGroup(group);

                expect(isEditable).toBe(true);
            });
        });
    });

    describe('GIVEN Ungrouped', () => {
        describe('WHEN checking it', () => {
            it('THEN returns false', () => {
                const group: CategoryGroup = { color: 'gray', isSystem: true } as any;

                const isEditable = isEditableGroup(group);

                expect(isEditable).toBe(false);
            });
        });
    });
});
