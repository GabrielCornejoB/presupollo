import { changedFields } from '#lib/changed-fields.ts';
import { describe, expect, it } from 'vitest';

describe('changedFields', () => {
    describe('GIVEN one edited field', () => {
        describe('WHEN comparing with the original', () => {
            it('THEN returns only that field', () => {
                const original = { id: 'c1', name: 'Food', icon: 'tag' };

                const changes = changedFields(original, { name: 'Groceries', icon: 'tag' });

                expect(changes).toEqual({ name: 'Groceries' });
            });
        });
    });

    describe('GIVEN no edited field', () => {
        describe('WHEN comparing with the original', () => {
            it('THEN returns null', () => {
                const original = { id: 'c1', name: 'Food', icon: 'tag' };

                const changes = changedFields(original, { name: 'Food', icon: 'tag' });

                expect(changes).toBeNull();
            });
        });
    });
});
