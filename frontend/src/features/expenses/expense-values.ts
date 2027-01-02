import type { components } from '#api/schema.d.ts';
import { changedFields } from '#lib/changed-fields.ts';

type Transaction = components['schemas']['Transaction'];
type CreateTransaction = components['schemas']['CreateTransaction'];
type UpdateTransaction = components['schemas']['UpdateTransaction'];

/** What the expense form holds. The amount is the digits of whole pesos. */
export interface ExpenseValues {
    amount: string;
    categoryId: string;
    date: string;
    description: string;
}

/** The checks made before sending (docs/decisions/027-form-validation-in-two-layers.md). */
export function missingFields({ amount, categoryId, date }: ExpenseValues) {
    return { amount: Number(amount) <= 0, categoryId: !categoryId, date: !date };
}

function toFields({ amount, categoryId, date, description }: ExpenseValues) {
    return {
        amountMinor: Number(amount) * 100,
        categoryId,
        date,
        description: description.trim() || null,
    };
}

export function createBody(values: ExpenseValues, paymentMethodId: string): CreateTransaction {
    const { amountMinor, description, ...fields } = toFields(values);
    return {
        ...fields,
        amount: { amountMinor, currency: 'COP' },
        paymentMethodId,
        ...(description !== null && { description }),
    };
}

/** Holds only what changed. Null means there is nothing to send. */
export function updateBody(expense: Transaction, values: ExpenseValues): UpdateTransaction | null {
    const original = { ...expense, amountMinor: expense.amount.amountMinor };
    const changes = changedFields(original, toFields(values));
    if (!changes) return null;

    const { amountMinor, ...fields } = changes;
    return {
        ...fields,
        ...(amountMinor !== undefined && {
            amount: { amountMinor, currency: expense.amount.currency },
        }),
    };
}
