import type { Money, Transaction } from '../models/transaction.model.ts';

export interface NewTransaction {
    id?: string;
    date: string;
    amount: Money;
    categoryId: string;
    paymentMethodId: string;
    description: string | null;
}

export type TransactionChanges = Partial<Omit<NewTransaction, 'id'>>;

export interface TransactionFilters {
    dateFrom?: string;
    dateTo?: string;
    /** A transaction matches when it is in any of these categories or any of these groups. */
    categoryIds?: string[];
    groupIds?: string[];
}

/** The place of a transaction in the list, which is ordered by date and then id, both descending. */
export interface TransactionPosition {
    date: string;
    id: string;
}

export interface PageRequest {
    size: number;
    after?: TransactionPosition;
}

export interface TransactionPage {
    items: Transaction[];
    next: TransactionPosition | null;
}

export interface TransactionRepository {
    findPage(filters: TransactionFilters, page: PageRequest): Promise<TransactionPage>;
    findById(id: string): Promise<Transaction | null>;
    /** Also true for the id of a deleted transaction. */
    isIdTaken(id: string): Promise<boolean>;
    countByCategory(categoryId: string): Promise<number>;
    create(data: NewTransaction): Promise<Transaction>;
    update(id: string, changes: TransactionChanges): Promise<Transaction | null>;
    /** False when no live transaction has that id. */
    delete(id: string): Promise<boolean>;
}
