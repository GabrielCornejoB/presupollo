import type { components } from '#api/schema.d.ts';
import { isEditableGroup } from '#features/categories/group-form-section.tsx';
import { describe, expect, it } from 'vitest';

type CategoryGroup = components['schemas']['CategoryGroup'];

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
