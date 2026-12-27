import { paymentMethod } from '../schema/payment-method.table.ts';
import { SyncTableDrizzleDao } from './sync-table.drizzle-dao.ts';

export class PaymentMethodDrizzleDao extends SyncTableDrizzleDao<typeof paymentMethod> {
    constructor() {
        super(paymentMethod);
    }
}
