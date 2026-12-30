import type { components } from '#api/schema.d.ts';
import { isEditableCategory } from '#features/categories/category-form-section.tsx';
import { describe, expect, it } from 'vitest';

type Category = components['schemas']['Category'];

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
