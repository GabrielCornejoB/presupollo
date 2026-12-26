import type { categoryGroup } from '../schema/category-group.table.ts';
import type { category } from '../schema/category.table.ts';
import { UNGROUPED_ID } from './category-group.seed.ts';

export type SampleCategoryGroup = Omit<typeof categoryGroup.$inferInsert, 'nameKey'>;
export type SampleCategory = Omit<typeof category.$inferInsert, 'nameKey'>;

const HOME_ID = '01a2b47e-6b3a-74f2-9980-750caded592b';
const FOOD_ID = '01a2b47e-6b3a-74f2-9980-7afffec32ace';
const TRANSPORT_ID = '01a2b47e-6b3a-74f2-9980-7c4de8219ac6';
const HEALTH_ID = '01a2b47e-6b3a-74f2-9980-808e25199371';
const LEISURE_ID = '01a2b47e-6b3a-74f2-9980-864989c1287d';

export const sampleCategoryGroups: SampleCategoryGroup[] = [
    { id: HOME_ID, name: 'Home', color: 'blue' },
    { id: FOOD_ID, name: 'Food', color: 'orange' },
    { id: TRANSPORT_ID, name: 'Transport', color: 'violet' },
    { id: HEALTH_ID, name: 'Health', color: 'emerald' },
    { id: LEISURE_ID, name: 'Leisure', color: 'pink' },
];

export const sampleCategories: SampleCategory[] = [
    { id: '01a2b47e-6b3a-74f2-9980-8947b2238874', groupId: HOME_ID, name: 'Rent', icon: 'house' },
    {
        id: '01a2b47e-6b3a-74f2-9980-8d6bb3b7acd3',
        groupId: HOME_ID,
        name: 'Utilities',
        icon: 'zap',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-93094890e72c',
        groupId: HOME_ID,
        name: 'Internet',
        icon: 'wifi',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-95e7f275b83c',
        groupId: FOOD_ID,
        name: 'Groceries',
        icon: 'shopping_cart',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-9919ccd91342',
        groupId: FOOD_ID,
        name: 'Restaurants',
        icon: 'utensils',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-9c32ee88ac69',
        groupId: FOOD_ID,
        name: 'Coffee',
        icon: 'coffee',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-a04f38e3e413',
        groupId: TRANSPORT_ID,
        name: 'Public transport',
        icon: 'bus',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-a4aaf84ef4b8',
        groupId: TRANSPORT_ID,
        name: 'Fuel',
        icon: 'fuel',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-aa326a218a29',
        groupId: TRANSPORT_ID,
        name: 'Taxi',
        icon: 'car',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-ad0f6aef840b',
        groupId: HEALTH_ID,
        name: 'Pharmacy',
        icon: 'pill',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-b27cafe75bbb',
        groupId: HEALTH_ID,
        name: 'Gym',
        icon: 'dumbbell',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-b5848a645ad9',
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
        id: '01a2b47e-6b3a-74f2-9980-bd1e0149499b',
        groupId: LEISURE_ID,
        name: 'Books',
        icon: 'book_open',
    },
    {
        id: '01a2b47e-6b3a-74f2-9980-c23048f79280',
        groupId: UNGROUPED_ID,
        name: 'Gifts',
        icon: 'gift',
    },
];
