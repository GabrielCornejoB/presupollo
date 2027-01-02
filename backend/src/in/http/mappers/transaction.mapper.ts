import type { Transaction } from '#domain/models/transaction.model.ts';
import type {
    PageRequest,
    TransactionFilters,
    TransactionPage,
    TransactionPosition,
} from '#domain/ports/transaction.repository.ts';

import type { components, operations } from '../api/schema.d.ts';
import { ValidationError } from '../errors/validation.error.ts';

type TransactionResponse = components['schemas']['Transaction'];
type PageResponse = components['schemas']['TransactionPage'];
export type ListTransactionsQuery = NonNullable<
    operations['listTransactions']['parameters']['query']
>;

const DEFAULT_PAGE_SIZE = 50;

export class TransactionHttpMapper {
    toFilters({
        dateFrom,
        dateTo,
        categoryId,
        groupId,
    }: ListTransactionsQuery): TransactionFilters {
        return { dateFrom, dateTo, categoryIds: categoryId, groupIds: groupId };
    }

    toPageRequest({ pageSize, page }: ListTransactionsQuery): PageRequest {
        return {
            size: pageSize ?? DEFAULT_PAGE_SIZE,
            after: page === undefined ? undefined : this.toPosition(page),
        };
    }

    toPageResponse({ items, next }: TransactionPage): PageResponse {
        return {
            items: items.map((transaction) => this.toResponse(transaction)),
            nextPage: next && this.toToken(next),
        };
    }

    toResponse(transaction: Transaction): TransactionResponse {
        return {
            id: transaction.id,
            date: transaction.date,
            amount: transaction.amount,
            categoryId: transaction.categoryId,
            paymentMethodId: transaction.paymentMethodId,
            description: transaction.description,
            createdAt: transaction.createdAt,
            updatedAt: transaction.updatedAt,
            version: transaction.version,
        };
    }

    private toToken({ date, id }: TransactionPosition): string {
        return Buffer.from(JSON.stringify([date, id])).toString('base64url');
    }

    private toPosition(token: string): TransactionPosition {
        try {
            const parts: unknown = JSON.parse(Buffer.from(token, 'base64url').toString());
            const [date, id] = Array.isArray(parts) ? (parts as unknown[]) : [];
            if (typeof date === 'string' && typeof id === 'string') return { date, id };
        } catch {
            // Not JSON: rejected like any other content that isn't a position.
        }
        throw new ValidationError([{ parameter: 'page', rule: 'invalid' }]);
    }
}
