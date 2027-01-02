import type { paymentMethod } from '../schema/payment-method.table.ts';

export const MAIN_ACCOUNT_ID = '01a2b47e-6b3a-74f2-9980-c5b1a0d4e7f2';

export const mainAccountSeed: typeof paymentMethod.$inferInsert = {
    id: MAIN_ACCOUNT_ID,
    name: 'Main account',
    nameKey: 'main account',
};
