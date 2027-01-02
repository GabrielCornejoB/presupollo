import { groupByDay } from '#features/expenses/group-by-day.ts';
import { describe, expect, it } from 'vitest';

describe('groupByDay', () => {
    describe('GIVEN items sorted by date', () => {
        describe('WHEN grouping them', () => {
            it('THEN keeps their order under one entry per day', () => {
                const items = [
                    { date: '2026-12-21' },
                    { date: '2026-12-21' },
                    { date: '2026-12-19' },
                ];

                const days = groupByDay(items);

                expect(days).toEqual([
                    { date: '2026-12-21', items: [items[0], items[1]] },
                    { date: '2026-12-19', items: [items[2]] },
                ]);
            });
        });
    });
});
