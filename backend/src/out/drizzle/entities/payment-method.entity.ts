import type { paymentMethod } from '../schema/payment-method.table.ts';

export type PaymentMethodEntity = typeof paymentMethod.$inferSelect;
