import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import {
    IdAlreadyExistsError,
    NameAlreadyExistsError,
} from '#domain/errors/already-exists.error.ts';
import { BuiltInRecordError } from '#domain/errors/built-in-record.error.ts';
import { NotFoundError, ReferenceNotFoundError } from '#domain/errors/not-found.error.ts';
import { UNCATEGORIZED_ID, type Category } from '#domain/models/category.model.ts';
import type { CategoryGroupRepository } from '#domain/ports/category-group.repository.ts';
import type { CategoryRepository } from '#domain/ports/category.repository.ts';
import type { TransactionRepository } from '#domain/ports/transaction.repository.ts';
import type { NameKeyService } from '#domain/services/name-key.service.ts';
import { CategoryUseCase } from '#domain/use-cases/category.use-case.ts';

describe('CategoryUseCase', () => {
    let categories: Mocked<CategoryRepository>;
    let groups: Mocked<CategoryGroupRepository>;
    let transactions: Mocked<TransactionRepository>;
    let nameKeys: Mocked<NameKeyService>;
    let category: Category;
    let useCase: CategoryUseCase;

    beforeEach(() => {
        categories = {
            findAll: vi.fn(),
            findById: vi.fn(),
            isIdTaken: vi.fn(),
            findByNameKey: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            countByGroup: vi.fn(),
            deleteMovingTransactions: vi.fn(),
        };
        groups = { findById: vi.fn() } as any;
        transactions = { countByCategory: vi.fn() } as any;
        nameKeys = { toKey: vi.fn(), toFreeName: vi.fn() };
        nameKeys.toFreeName.mockImplementation(async (_resource, name, findByNameKey) => {
            const nameKey = `key of ${name}`;
            await findByNameKey(nameKey);
            return { name: `free ${name}`, nameKey };
        });
        category = {
            id: 'a',
            groupId: 'g1',
            name: 'Food',
            icon: 'pizza',
            isSystem: false,
            createdAt: '2026-12-26T10:00:00.000Z',
            updatedAt: '2026-12-26T10:00:00.000Z',
            version: 1,
        };
        useCase = new CategoryUseCase(categories, groups, transactions, nameKeys);
    });

    describe('list', () => {
        describe('GIVEN some records', () => {
            describe('WHEN listing them', () => {
                it('THEN returns all of them', async () => {
                    categories.findAll.mockResolvedValue([category]);

                    const result = await useCase.list();

                    expect(result).toEqual([category]);
                });
            });
        });
    });

    describe('create', () => {
        describe('GIVEN a free id AND name, a group that exists AND an icon', () => {
            describe('WHEN creating the category', () => {
                it('THEN saves the free name, its key, the group AND the icon', async () => {
                    categories.isIdTaken.mockResolvedValue(false);
                    groups.findById.mockResolvedValue({ id: 'g1' } as any);
                    categories.create.mockResolvedValue(category);

                    const result = await useCase.create({
                        id: 'a',
                        groupId: 'g1',
                        name: 'Food',
                        icon: 'pizza',
                    });

                    expect(categories.findByNameKey).toHaveBeenCalledExactlyOnceWith('key of Food');
                    expect(nameKeys.toFreeName).toHaveBeenCalledExactlyOnceWith(
                        'category',
                        'Food',
                        expect.any(Function),
                    );
                    expect(groups.findById).toHaveBeenCalledExactlyOnceWith('g1');
                    expect(categories.create).toHaveBeenCalledExactlyOnceWith({
                        id: 'a',
                        groupId: 'g1',
                        name: 'free Food',
                        nameKey: 'key of Food',
                        icon: 'pizza',
                    });
                    expect(result).toEqual(category);
                });
            });
        });

        describe('GIVEN no icon', () => {
            describe('WHEN creating the category', () => {
                it('THEN gives it the tag icon', async () => {
                    groups.findById.mockResolvedValue({ id: 'g1' } as any);

                    await useCase.create({ groupId: 'g1', name: 'Food' });

                    expect(categories.create).toHaveBeenCalledExactlyOnceWith(
                        expect.objectContaining({ icon: 'tag' }),
                    );
                });
            });
        });

        describe('GIVEN a group that does not exist', () => {
            describe('WHEN creating the category', () => {
                it('THEN throws a reference not found error AND creates nothing', async () => {
                    groups.findById.mockResolvedValue(null);

                    const act = useCase.create({ groupId: 'missing', name: 'Food' });

                    await expect(act).rejects.toThrow(
                        new ReferenceNotFoundError({
                            resource: 'category_group',
                            field: 'groupId',
                        }),
                    );
                    expect(categories.create).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN an id that is already used', () => {
            describe('WHEN creating with it', () => {
                it('THEN throws an id already exists error AND creates nothing', async () => {
                    categories.isIdTaken.mockResolvedValue(true);

                    const act = useCase.create({ id: 'a', groupId: 'g1', name: 'Food' });

                    await expect(act).rejects.toThrow(new IdAlreadyExistsError('a'));
                    expect(categories.isIdTaken).toHaveBeenCalledExactlyOnceWith('a');
                    expect(categories.create).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN a name that is taken', () => {
            describe('WHEN creating with it', () => {
                it('THEN throws a name already exists error AND creates nothing', async () => {
                    nameKeys.toFreeName.mockRejectedValue(new NameAlreadyExistsError('category'));

                    const act = useCase.create({ groupId: 'g1', name: 'Food' });

                    await expect(act).rejects.toThrow(new NameAlreadyExistsError('category'));
                    expect(categories.create).not.toHaveBeenCalled();
                });
            });
        });
    });

    describe('update', () => {
        describe('GIVEN no live record has that id', () => {
            describe('WHEN updating it', () => {
                it('THEN throws a not found error AND updates nothing', async () => {
                    categories.findById.mockResolvedValue(null);

                    const act = useCase.update('missing', { name: 'Meals' });

                    await expect(act).rejects.toThrow(new NotFoundError({ resource: 'category' }));
                    expect(categories.update).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN a built-in record', () => {
            describe('WHEN updating it', () => {
                it('THEN throws a built-in record error AND updates nothing', async () => {
                    categories.findById.mockResolvedValue({ ...category, isSystem: true });

                    const act = useCase.update('a', { icon: 'tag' });

                    await expect(act).rejects.toThrow(new BuiltInRecordError('category'));
                    expect(categories.update).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN a new name that is free', () => {
            describe('WHEN updating it', () => {
                it('THEN saves the free name AND its key, and nothing else', async () => {
                    categories.findById.mockResolvedValue(category);
                    categories.update.mockResolvedValue({ ...category, name: 'Meals' });

                    const result = await useCase.update('a', { name: 'Meals' });

                    expect(categories.findByNameKey).toHaveBeenCalledExactlyOnceWith(
                        'key of Meals',
                    );
                    expect(nameKeys.toFreeName).toHaveBeenCalledExactlyOnceWith(
                        'category',
                        'Meals',
                        expect.any(Function),
                        'a',
                    );
                    expect(categories.update).toHaveBeenCalledExactlyOnceWith('a', {
                        name: 'free Meals',
                        nameKey: 'key of Meals',
                    });
                    expect(result).toEqual({ ...category, name: 'Meals' });
                });
            });
        });

        describe('GIVEN the name of another record', () => {
            describe('WHEN updating it', () => {
                it('THEN throws a name already exists error AND updates nothing', async () => {
                    categories.findById.mockResolvedValue(category);
                    nameKeys.toFreeName.mockRejectedValue(new NameAlreadyExistsError('category'));

                    const act = useCase.update('a', { name: 'Meals' });

                    await expect(act).rejects.toThrow(new NameAlreadyExistsError('category'));
                    expect(categories.update).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN the record is deleted while updating it', () => {
            describe('WHEN updating it', () => {
                it('THEN throws a not found error', async () => {
                    categories.findById.mockResolvedValue(category);
                    categories.update.mockResolvedValue(null);

                    const act = useCase.update('a', { icon: 'tag' });

                    await expect(act).rejects.toThrow(new NotFoundError({ resource: 'category' }));
                });
            });
        });

        describe('GIVEN another group that exists', () => {
            describe('WHEN moving the category to it', () => {
                it('THEN saves only the group', async () => {
                    categories.findById.mockResolvedValue(category);
                    groups.findById.mockResolvedValue({ id: 'g2' } as any);
                    categories.update.mockResolvedValue({ ...category, groupId: 'g2' });

                    const result = await useCase.update('a', { groupId: 'g2' });

                    expect(groups.findById).toHaveBeenCalledExactlyOnceWith('g2');
                    expect(categories.update).toHaveBeenCalledExactlyOnceWith('a', {
                        groupId: 'g2',
                    });
                    expect(result).toEqual({ ...category, groupId: 'g2' });
                });
            });
        });

        describe('GIVEN a group that does not exist', () => {
            describe('WHEN moving the category to it', () => {
                it('THEN throws a reference not found error AND updates nothing', async () => {
                    categories.findById.mockResolvedValue(category);
                    groups.findById.mockResolvedValue(null);

                    const act = useCase.update('a', { groupId: 'missing' });

                    await expect(act).rejects.toThrow(
                        new ReferenceNotFoundError({
                            resource: 'category_group',
                            field: 'groupId',
                        }),
                    );
                    expect(categories.update).not.toHaveBeenCalled();
                });
            });
        });
    });

    describe('getDeletionImpact', () => {
        describe('GIVEN a record with transactions', () => {
            describe('WHEN getting its deletion impact', () => {
                it('THEN returns how many transactions it has', async () => {
                    categories.findById.mockResolvedValue(category);
                    transactions.countByCategory.mockResolvedValue(3);

                    const impact = await useCase.getDeletionImpact('a');

                    expect(transactions.countByCategory).toHaveBeenCalledExactlyOnceWith('a');
                    expect(impact).toBe(3);
                });
            });
        });

        describe('GIVEN no live record has that id', () => {
            describe('WHEN getting its deletion impact', () => {
                it('THEN throws a not found error for that kind of record', async () => {
                    categories.findById.mockResolvedValue(null);

                    const act = useCase.getDeletionImpact('missing');

                    await expect(act).rejects.toThrow(new NotFoundError({ resource: 'category' }));
                    expect(transactions.countByCategory).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN a built-in record', () => {
            describe('WHEN getting its deletion impact', () => {
                it('THEN throws a built-in record error', async () => {
                    categories.findById.mockResolvedValue({ ...category, isSystem: true });

                    const act = useCase.getDeletionImpact('a');

                    await expect(act).rejects.toThrow(new BuiltInRecordError('category'));
                    expect(transactions.countByCategory).not.toHaveBeenCalled();
                });
            });
        });
    });

    describe('delete', () => {
        describe('GIVEN a live record', () => {
            describe('WHEN deleting it', () => {
                it('THEN deletes it, moving its transactions to the built-in record', async () => {
                    categories.findById.mockResolvedValue(category);
                    categories.deleteMovingTransactions.mockResolvedValue(true);

                    await useCase.delete('a');

                    expect(categories.deleteMovingTransactions).toHaveBeenCalledExactlyOnceWith(
                        'a',
                        UNCATEGORIZED_ID,
                    );
                });
            });
        });

        describe('GIVEN no live record has that id', () => {
            describe('WHEN deleting it', () => {
                it('THEN throws a not found error for that kind of record', async () => {
                    categories.findById.mockResolvedValue(null);

                    const act = useCase.delete('missing');

                    await expect(act).rejects.toThrow(new NotFoundError({ resource: 'category' }));
                    expect(categories.deleteMovingTransactions).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN a built-in record', () => {
            describe('WHEN deleting it', () => {
                it('THEN throws a built-in record error', async () => {
                    categories.findById.mockResolvedValue({ ...category, isSystem: true });

                    const act = useCase.delete('a');

                    await expect(act).rejects.toThrow(new BuiltInRecordError('category'));
                    expect(categories.deleteMovingTransactions).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN the record is deleted by another request meanwhile', () => {
            describe('WHEN deleting it', () => {
                it('THEN throws a not found error for that kind of record', async () => {
                    categories.findById.mockResolvedValue(category);
                    categories.deleteMovingTransactions.mockResolvedValue(false);

                    const act = useCase.delete('a');

                    await expect(act).rejects.toThrow(new NotFoundError({ resource: 'category' }));
                });
            });
        });
    });
});
