import type { appInfo } from '../schema/app-info.table.ts';

export const APP_INFO_ID = '01a29512-e038-7081-b514-d3361e5d8b88';

export const appInfoSeed: typeof appInfo.$inferInsert = {
    id: APP_INFO_ID,
    name: 'Presupollo',
    appVersion: '0.0.0',
};
