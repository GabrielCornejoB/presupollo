import type { components } from '#api/schema.d.ts';
import { addDays, today } from '#lib/date.ts';

import { newRecord, sampleCategories, sampleId } from './sample-data.ts';

type Transaction = components['schemas']['Transaction'];

export const samplePaymentMethods: components['schemas']['PaymentMethod'][] = [
    {
        id: sampleId(201),
        name: 'Main account',
        createdAt: '2026-12-22T14:03:00.000Z',
        updatedAt: '2026-12-22T14:03:00.000Z',
        version: 1,
    },
];

/** Description, pesos and category name. */
const purchases: [string | null, number, string][] = [
    ['Weekly groceries', 186_400, 'Groceries'],
    ['Lunch with Laura', 48_000, 'Restaurants'],
    ['Gas for the car', 90_000, 'Transport'],
    [null, 32_500, 'Pharmacy'],
    ['Movie tickets', 41_000, 'Going out'],
    ['Internet bill', 104_900, 'Utilities'],
    ['Cash withdrawal fee', 7_200, 'Uncategorized'],
    ['Running shoes', 329_900, 'Clothing'],
    ['Coffee beans', 38_000, 'Groceries'],
    ['Taxi home', 18_600, 'Transport'],
    ['Haircut', 45_000, 'Personal care'],
    ['Rent', 1_850_000, 'Housing'],
];

/** Enough for several pages, dated back from the day they are loaded. */
export function sampleExpenses(): Transaction[] {
    const currentDay = today();
    return Array.from({ length: 130 }, (_item, index) => {
        const [description, pesos, categoryName] = purchases[index % purchases.length]!;
        const category = sampleCategories.find(({ name }) => name === categoryName)!;
        const { isSystem: _, ...record } = newRecord(sampleId(1000 - index));
        return {
            ...record,
            date: addDays(currentDay, -Math.floor(index / 3)),
            amount: { amountMinor: pesos * 100, currency: 'COP' },
            categoryId: category.id,
            paymentMethodId: samplePaymentMethods[0]!.id,
            description,
        };
    });
}
