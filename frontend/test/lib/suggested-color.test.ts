import { selectableColors } from '#lib/group-colors.ts';
import type { GroupColor } from '#lib/group-colors.ts';
import { suggestedColor } from '#lib/suggested-color.ts';
import { describe, expect, it } from 'vitest';

describe('suggestedColor', () => {
    describe('GIVEN groups that use some colors', () => {
        describe('WHEN suggesting a color', () => {
            it('THEN returns the first one no group uses', () => {
                const groups: { color: GroupColor }[] = [
                    { color: 'gray' },
                    { color: 'orange' },
                    { color: 'red' },
                    { color: 'lime' },
                ];

                const color = suggestedColor(groups);

                expect(color).toBe('amber');
            });
        });
    });

    describe('GIVEN groups that use every color', () => {
        describe('WHEN suggesting a color', () => {
            it('THEN returns the first color', () => {
                const groups = selectableColors.map((color) => ({ color }));

                const color = suggestedColor(groups);

                expect(color).toBe('red');
            });
        });
    });
});
