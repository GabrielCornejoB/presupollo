import type { transaction } from '../schema/transaction.table.ts';

export type TransactionEntity = typeof transaction.$inferSelect;
