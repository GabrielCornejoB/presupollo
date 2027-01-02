import { UNGROUPED_ID } from '#domain/models/category-group.model.ts';

import type { categoryGroup } from '../schema/category-group.table.ts';
import type { category } from '../schema/category.table.ts';

export type SampleCategoryGroup = Omit<typeof categoryGroup.$inferInsert, 'nameKey'>;
export type SampleCategory = Omit<typeof category.$inferInsert, 'nameKey'>;

const HOME_ID = '01a2b47e-6b3a-74f2-9980-750caded592b';
const FOOD_ID = '01a2b47e-6b3a-74f2-9980-7afffec32ace';
const TRANSPORT_ID = '01a2b47e-6b3a-74f2-9980-7c4de8219ac6';
const HEALTH_ID = '01a2b47e-6b3a-74f2-9980-808e25199371';
const LEISURE_ID = '01a2b47e-6b3a-74f2-9980-864989c1287d';
const RENT_ID = '01a2b47e-6b3a-74f2-9980-8947b2238874';
const UTILITIES_ID = '01a2b47e-6b3a-74f2-9980-8d6bb3b7acd3';
const INTERNET_ID = '01a2b47e-6b3a-74f2-9980-93094890e72c';
const GROCERIES_ID = '01a2b47e-6b3a-74f2-9980-95e7f275b83c';
const RESTAURANTS_ID = '01a2b47e-6b3a-74f2-9980-9919ccd91342';
const COFFEE_ID = '01a2b47e-6b3a-74f2-9980-9c32ee88ac69';
const PUBLIC_TRANSPORT_ID = '01a2b47e-6b3a-74f2-9980-a04f38e3e413';
const FUEL_ID = '01a2b47e-6b3a-74f2-9980-a4aaf84ef4b8';
const TAXI_ID = '01a2b47e-6b3a-74f2-9980-aa326a218a29';
const PHARMACY_ID = '01a2b47e-6b3a-74f2-9980-ad0f6aef840b';
const GYM_ID = '01a2b47e-6b3a-74f2-9980-b27cafe75bbb';
const MOVIES_ID = '01a2b47e-6b3a-74f2-9980-b5848a645ad9';
const BOOKS_ID = '01a2b47e-6b3a-74f2-9980-bd1e0149499b';
const GIFTS_ID = '01a2b47e-6b3a-74f2-9980-c23048f79280';

export const sampleCategoryGroups: SampleCategoryGroup[] = [
    { id: HOME_ID, name: 'Home', color: 'blue' },
    { id: FOOD_ID, name: 'Food', color: 'orange' },
    { id: TRANSPORT_ID, name: 'Transport', color: 'violet' },
    { id: HEALTH_ID, name: 'Health', color: 'emerald' },
    { id: LEISURE_ID, name: 'Leisure', color: 'pink' },
];

export const sampleCategories: SampleCategory[] = [
    { id: RENT_ID, groupId: HOME_ID, name: 'Rent', icon: 'house' },
    {
        id: UTILITIES_ID,
        groupId: HOME_ID,
        name: 'Utilities',
        icon: 'zap',
    },
    {
        id: INTERNET_ID,
        groupId: HOME_ID,
        name: 'Internet',
        icon: 'wifi',
    },
    {
        id: GROCERIES_ID,
        groupId: FOOD_ID,
        name: 'Groceries',
        icon: 'shopping_cart',
    },
    {
        id: RESTAURANTS_ID,
        groupId: FOOD_ID,
        name: 'Restaurants',
        icon: 'utensils',
    },
    {
        id: COFFEE_ID,
        groupId: FOOD_ID,
        name: 'Coffee',
        icon: 'coffee',
    },
    {
        id: PUBLIC_TRANSPORT_ID,
        groupId: TRANSPORT_ID,
        name: 'Public transport',
        icon: 'bus',
    },
    {
        id: FUEL_ID,
        groupId: TRANSPORT_ID,
        name: 'Fuel',
        icon: 'fuel',
    },
    {
        id: TAXI_ID,
        groupId: TRANSPORT_ID,
        name: 'Taxi',
        icon: 'car',
    },
    {
        id: PHARMACY_ID,
        groupId: HEALTH_ID,
        name: 'Pharmacy',
        icon: 'pill',
    },
    {
        id: GYM_ID,
        groupId: HEALTH_ID,
        name: 'Gym',
        icon: 'dumbbell',
    },
    {
        id: MOVIES_ID,
        groupId: LEISURE_ID,
        name: 'Movies',
        icon: 'film',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-b8a8dfbd2e8e',
        groupId: LEISURE_ID,
        name: 'Travel',
        icon: 'plane',
    },
    {
        id: BOOKS_ID,
        groupId: LEISURE_ID,
        name: 'Books',
        icon: 'book_open',
    },
    {
        id: GIFTS_ID,
        groupId: UNGROUPED_ID,
        name: 'Gifts',
        icon: 'gift',
    },
];

export interface SampleExpense {
    id: string;
    /** Counted back from the day it is loaded, so the current month never starts out empty. */
    daysAgo: number;
    categoryId: string;
    amountMinor: number;
    description: string | null;
}

type Purchase = [categoryId: string, pesos: number, description: string | null];

const PURCHASES: Purchase[] = [
    [GROCERIES_ID, 186_400, 'Weekly groceries'],
    [COFFEE_ID, 7_500, null],
    [PUBLIC_TRANSPORT_ID, 3_200, null],
    [RESTAURANTS_ID, 48_000, 'Lunch'],
    [TAXI_ID, 14_800, 'Ride home'],
    [PHARMACY_ID, 32_600, null],
    [FUEL_ID, 90_000, null],
    [MOVIES_ID, 26_000, 'Movie night'],
    [UTILITIES_ID, 143_200, 'Power and water'],
    [INTERNET_ID, 89_900, null],
    [RENT_ID, 1_450_000, 'Rent'],
    [GYM_ID, 95_000, 'Monthly pass'],
    [BOOKS_ID, 62_000, null],
    [GIFTS_ID, 75_000, 'Birthday present'],
];

/** More than one page of the default size. */
const EXPENSE_COUNT = 70;
const DAYS_COVERED = 90;

export const sampleExpenses: SampleExpense[] = Array.from({ length: EXPENSE_COUNT }, (_, index) => {
    const [categoryId, pesos, description] = PURCHASES[index % PURCHASES.length]!;
    return {
        id: `01a2b47e-6b3a-74f2-9981-${String(index).padStart(12, '0')}`,
        daysAgo: Math.floor((index * DAYS_COVERED) / EXPENSE_COUNT),
        categoryId,
        amountMinor: pesos * 100,
        description,
    };
});
