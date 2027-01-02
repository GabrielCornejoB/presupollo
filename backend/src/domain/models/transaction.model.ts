export type Currency = 'COP';

export interface Money {
    amountMinor: number;
    currency: Currency;
}

export interface Transaction {
    id: string;
    date: string;
    amount: Money;
    categoryId: string;
    paymentMethodId: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
    version: number;
}
