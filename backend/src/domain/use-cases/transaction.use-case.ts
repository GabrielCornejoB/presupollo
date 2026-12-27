import { IdAlreadyExistsError } from '../errors/already-exists.error.ts';
import {
    NotFoundError,
    ReferenceNotFoundError,
    type MissingReference,
} from '../errors/not-found.error.ts';
import type { Transaction } from '../models/transaction.model.ts';
import type { CategoryRepository } from '../ports/category.repository.ts';
import type { PaymentMethodRepository } from '../ports/payment-method.repository.ts';
import type {
    NewTransaction,
    PageRequest,
    TransactionChanges,
    TransactionFilters,
    TransactionPage,
    TransactionRepository,
} from '../ports/transaction.repository.ts';

export type CreateTransactionData = Omit<NewTransaction, 'description'> & {
    description?: string | null;
};

export class TransactionUseCase {
    private readonly transactions: TransactionRepository;
    private readonly categories: CategoryRepository;
    private readonly paymentMethods: PaymentMethodRepository;

    constructor(
        transactions: TransactionRepository,
        categories: CategoryRepository,
        paymentMethods: PaymentMethodRepository,
    ) {
        this.transactions = transactions;
        this.categories = categories;
        this.paymentMethods = paymentMethods;
    }

    list(filters: TransactionFilters, page: PageRequest): Promise<TransactionPage> {
        return this.transactions.findPage(filters, page);
    }

    async getById(id: string): Promise<Transaction> {
        const transaction = await this.transactions.findById(id);
        if (!transaction) throw new NotFoundError({ resource: 'transaction' });
        return transaction;
    }

    async create(data: CreateTransactionData): Promise<Transaction> {
        if (data.id && (await this.transactions.isIdTaken(data.id))) {
            throw new IdAlreadyExistsError(data.id);
        }
        await this.checkReferencesExist(data);
        return this.transactions.create({
            ...data,
            description: data.description?.trim() ?? null,
        });
    }

    async update(id: string, changes: TransactionChanges): Promise<Transaction> {
        await this.getById(id);
        await this.checkReferencesExist(changes);
        const updated = await this.transactions.update(id, {
            ...changes,
            description: changes.description?.trim() ?? changes.description,
        });
        if (!updated) throw new NotFoundError({ resource: 'transaction' });
        return updated;
    }

    async delete(id: string): Promise<void> {
        const deleted = await this.transactions.delete(id);
        if (!deleted) throw new NotFoundError({ resource: 'transaction' });
    }

    private async checkReferencesExist({
        categoryId,
        paymentMethodId,
    }: Pick<TransactionChanges, 'categoryId' | 'paymentMethodId'>): Promise<void> {
        const missing: MissingReference[] = [];
        if (categoryId !== undefined && !(await this.categories.findById(categoryId))) {
            missing.push({ resource: 'category', field: 'categoryId' });
        }
        if (
            paymentMethodId !== undefined &&
            !(await this.paymentMethods.findById(paymentMethodId))
        ) {
            missing.push({ resource: 'payment_method', field: 'paymentMethodId' });
        }
        const [first, ...rest] = missing;
        if (first) throw new ReferenceNotFoundError(first, ...rest);
    }
}
