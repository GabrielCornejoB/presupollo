import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import { IdAlreadyExistsError } from '#domain/errors/already-exists.error.ts';
import { NotFoundError, ReferenceNotFoundError } from '#domain/errors/not-found.error.ts';
import type { Transaction } from '#domain/models/transaction.model.ts';
import type { CategoryRepository } from '#domain/ports/category.repository.ts';
import type { PaymentMethodRepository } from '#domain/ports/payment-method.repository.ts';
import type { TransactionRepository } from '#domain/ports/transaction.repository.ts';
import {
    TransactionUseCase,
    type CreateTransactionData,
} from '#domain/use-cases/transaction.use-case.ts';

describe('TransactionUseCase', () => {
    let transactions: Mocked<TransactionRepository>;
    let categories: Mocked<CategoryRepository>;
    let paymentMethods: Mocked<PaymentMethodRepository>;
    let data: CreateTransactionData;
    let transaction: Transaction;
    let useCase: TransactionUseCase;

    beforeEach(() => {
        transactions = {
            findPage: vi.fn(),
            findById: vi.fn(),
            isIdTaken: vi.fn(),
            countByCategory: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        };
        categories = { findById: vi.fn() } as any;
        paymentMethods = { findAll: vi.fn(), findById: vi.fn() };
        data = {
            date: '2026-12-26',
            amount: { amountMinor: 500000, currency: 'COP' },
            categoryId: 'c1',
            paymentMethodId: 'p1',
        };
        transaction = { id: 't1' } as any;
        useCase = new TransactionUseCase(transactions, categories, paymentMethods);
    });

    describe('list', () => {
        describe('GIVEN filters AND a page', () => {
            describe('WHEN listing', () => {
                it('THEN returns that page of the matching transactions', async () => {
                    const page = { items: [transaction], next: null };
                    transactions.findPage.mockResolvedValue(page);

                    const result = await useCase.list({ dateFrom: '2026-12-01' }, { size: 10 });

                    expect(transactions.findPage).toHaveBeenCalledExactlyOnceWith(
                        { dateFrom: '2026-12-01' },
                        { size: 10 },
                    );
                    expect(result).toEqual(page);
                });
            });
        });
    });

    describe('getById', () => {
        describe('GIVEN the transaction exists', () => {
            describe('WHEN getting it', () => {
                it('THEN returns it', async () => {
                    transactions.findById.mockResolvedValue(transaction);

                    const result = await useCase.getById('t1');

                    expect(transactions.findById).toHaveBeenCalledExactlyOnceWith('t1');
                    expect(result).toEqual(transaction);
                });
            });
        });

        describe('GIVEN no live transaction has that id', () => {
            describe('WHEN getting it', () => {
                it('THEN throws a not found error', async () => {
                    transactions.findById.mockResolvedValue(null);

                    const act = useCase.getById('missing');

                    await expect(act).rejects.toThrow(
                        new NotFoundError({ resource: 'transaction' }),
                    );
                });
            });
        });
    });

    describe('create', () => {
        describe('GIVEN a free id, live references AND a description with spaces around it', () => {
            describe('WHEN creating', () => {
                it('THEN checks them AND saves it with the description trimmed', async () => {
                    transactions.isIdTaken.mockResolvedValue(false);
                    categories.findById.mockResolvedValue({ id: 'c1' } as any);
                    paymentMethods.findById.mockResolvedValue({ id: 'p1' } as any);
                    transactions.create.mockResolvedValue(transaction);

                    const result = await useCase.create({
                        ...data,
                        id: 't1',
                        description: '  Lunch ',
                    });

                    expect(categories.findById).toHaveBeenCalledExactlyOnceWith('c1');
                    expect(paymentMethods.findById).toHaveBeenCalledExactlyOnceWith('p1');
                    expect(transactions.create).toHaveBeenCalledExactlyOnceWith({
                        ...data,
                        id: 't1',
                        description: 'Lunch',
                    });
                    expect(result).toEqual(transaction);
                });
            });
        });

        describe('GIVEN no description', () => {
            describe('WHEN creating', () => {
                it('THEN saves it as null', async () => {
                    categories.findById.mockResolvedValue({ id: 'c1' } as any);
                    paymentMethods.findById.mockResolvedValue({ id: 'p1' } as any);

                    await useCase.create(data);

                    expect(transactions.create).toHaveBeenCalledExactlyOnceWith({
                        ...data,
                        description: null,
                    });
                });
            });
        });

        describe('GIVEN neither the category nor the account exists', () => {
            describe('WHEN creating', () => {
                it('THEN throws an error naming both AND creates nothing', async () => {
                    categories.findById.mockResolvedValue(null);
                    paymentMethods.findById.mockResolvedValue(null);

                    const act = useCase.create(data);

                    await expect(act).rejects.toThrow(
                        expect.objectContaining({
                            id: 'REFERENCE_NOT_FOUND',
                            fields: [
                                { name: 'categoryId', params: { resource: 'category' } },
                                {
                                    name: 'paymentMethodId',
                                    params: { resource: 'payment_method' },
                                },
                            ],
                        }),
                    );
                    expect(transactions.create).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN an id that is already used', () => {
            describe('WHEN creating with it', () => {
                it('THEN throws an id already exists error AND creates nothing', async () => {
                    transactions.isIdTaken.mockResolvedValue(true);

                    const act = useCase.create({ ...data, id: 't1' });

                    await expect(act).rejects.toThrow(new IdAlreadyExistsError('t1'));
                    expect(transactions.create).not.toHaveBeenCalled();
                });
            });
        });
    });

    describe('update', () => {
        describe('GIVEN only a new description', () => {
            describe('WHEN updating', () => {
                it('THEN saves it trimmed AND checks no reference', async () => {
                    transactions.findById.mockResolvedValue(transaction);
                    transactions.update.mockResolvedValue(transaction);

                    const result = await useCase.update('t1', { description: ' Dinner ' });

                    expect(transactions.update).toHaveBeenCalledExactlyOnceWith('t1', {
                        description: 'Dinner',
                    });
                    expect(categories.findById).not.toHaveBeenCalled();
                    expect(paymentMethods.findById).not.toHaveBeenCalled();
                    expect(result).toEqual(transaction);
                });
            });
        });

        describe('GIVEN a null description', () => {
            describe('WHEN updating', () => {
                it('THEN clears it', async () => {
                    transactions.findById.mockResolvedValue(transaction);
                    transactions.update.mockResolvedValue(transaction);

                    await useCase.update('t1', { description: null });

                    expect(transactions.update).toHaveBeenCalledExactlyOnceWith('t1', {
                        description: null,
                    });
                });
            });
        });

        describe('GIVEN a category that does not exist', () => {
            describe('WHEN updating to it', () => {
                it('THEN throws a reference not found error AND updates nothing', async () => {
                    transactions.findById.mockResolvedValue(transaction);
                    categories.findById.mockResolvedValue(null);

                    const act = useCase.update('t1', { categoryId: 'missing' });

                    await expect(act).rejects.toThrow(
                        new ReferenceNotFoundError({ resource: 'category', field: 'categoryId' }),
                    );
                    expect(transactions.update).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN no live transaction has that id', () => {
            describe('WHEN updating it', () => {
                it('THEN throws a not found error AND updates nothing', async () => {
                    transactions.findById.mockResolvedValue(null);

                    const act = useCase.update('missing', { date: '2026-12-26' });

                    await expect(act).rejects.toThrow(
                        new NotFoundError({ resource: 'transaction' }),
                    );
                    expect(transactions.update).not.toHaveBeenCalled();
                });
            });
        });
    });

    describe('delete', () => {
        describe('GIVEN the transaction exists', () => {
            describe('WHEN deleting it', () => {
                it('THEN deletes it', async () => {
                    transactions.delete.mockResolvedValue(true);

                    await useCase.delete('t1');

                    expect(transactions.delete).toHaveBeenCalledExactlyOnceWith('t1');
                });
            });
        });

        describe('GIVEN no live transaction has that id', () => {
            describe('WHEN deleting it', () => {
                it('THEN throws a not found error', async () => {
                    transactions.delete.mockResolvedValue(false);

                    const act = useCase.delete('missing');

                    await expect(act).rejects.toThrow(
                        new NotFoundError({ resource: 'transaction' }),
                    );
                });
            });
        });
    });
});
