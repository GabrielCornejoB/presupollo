import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import {
    IdAlreadyExistsError,
    NameAlreadyExistsError,
} from '#domain/errors/already-exists.error.ts';
import { BuiltInRecordError } from '#domain/errors/built-in-record.error.ts';
import { NotFoundError } from '#domain/errors/not-found.error.ts';
import {
    SELECTABLE_COLORS,
    UNGROUPED_ID,
    type CategoryGroup,
} from '#domain/models/category-group.model.ts';
import type { CategoryGroupRepository } from '#domain/ports/category-group.repository.ts';
import type { CategoryRepository } from '#domain/ports/category.repository.ts';
import type { NameKeyService } from '#domain/services/name-key.service.ts';
import { CategoryGroupUseCase } from '#domain/use-cases/category-group.use-case.ts';

describe('CategoryGroupUseCase', () => {
    let groups: Mocked<CategoryGroupRepository>;
    let categories: Mocked<CategoryRepository>;
    let nameKeys: Mocked<NameKeyService>;
    let group: CategoryGroup;
    let useCase: CategoryGroupUseCase;

    beforeEach(() => {
        groups = {
            findAll: vi.fn(),
            findById: vi.fn(),
            isIdTaken: vi.fn(),
            findByNameKey: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            deleteMovingCategories: vi.fn(),
        };
        categories = { countByGroup: vi.fn() } as any;
        nameKeys = { toKey: vi.fn(), toFreeName: vi.fn() };
        nameKeys.toFreeName.mockImplementation(async (_resource, name, findByNameKey) => {
            const nameKey = `key of ${name}`;
            await findByNameKey(nameKey);
            return { name: `free ${name}`, nameKey };
        });
        group = {
            id: 'a',
            name: 'Food',
            color: 'red',
            isSystem: false,
            createdAt: '2026-12-26T10:00:00.000Z',
            updatedAt: '2026-12-26T10:00:00.000Z',
            version: 1,
        };
        useCase = new CategoryGroupUseCase(groups, categories, nameKeys);
    });

    describe('list', () => {
        describe('GIVEN some records', () => {
            describe('WHEN listing them', () => {
                it('THEN returns all of them', async () => {
                    groups.findAll.mockResolvedValue([group]);

                    const result = await useCase.list();

                    expect(result).toEqual([group]);
                });
            });
        });
    });

    describe('create', () => {
        describe('GIVEN a free id AND name, AND a color', () => {
            describe('WHEN creating the group', () => {
                it('THEN saves the free name, its key AND the color', async () => {
                    groups.isIdTaken.mockResolvedValue(false);
                    groups.create.mockResolvedValue(group);

                    const result = await useCase.create({ id: 'a', name: 'Food', color: 'red' });

                    expect(groups.findByNameKey).toHaveBeenCalledExactlyOnceWith('key of Food');
                    expect(nameKeys.toFreeName).toHaveBeenCalledExactlyOnceWith(
                        'category_group',
                        'Food',
                        expect.any(Function),
                    );
                    expect(groups.create).toHaveBeenCalledExactlyOnceWith({
                        id: 'a',
                        name: 'free Food',
                        nameKey: 'key of Food',
                        color: 'red',
                    });
                    expect(result).toEqual(group);
                });
            });
        });

        describe('GIVEN no color AND groups that use some', () => {
            describe('WHEN creating the group', () => {
                it('THEN gives it the first color no group uses', async () => {
                    groups.findAll.mockResolvedValue([
                        { ...group, color: 'gray' },
                        { ...group, color: 'red' },
                        { ...group, color: 'amber' },
                    ]);

                    await useCase.create({ name: 'Food' });

                    expect(groups.create).toHaveBeenCalledExactlyOnceWith(
                        expect.objectContaining({ color: 'orange' }),
                    );
                });
            });
        });

        describe('GIVEN no color AND groups that use all of them', () => {
            describe('WHEN creating the group', () => {
                it('THEN gives it the first color', async () => {
                    groups.findAll.mockResolvedValue(
                        SELECTABLE_COLORS.map((color) => ({ color }) as CategoryGroup),
                    );

                    await useCase.create({ name: 'Food' });

                    expect(groups.create).toHaveBeenCalledExactlyOnceWith(
                        expect.objectContaining({ color: 'red' }),
                    );
                });
            });
        });

        describe('GIVEN an id that is already used', () => {
            describe('WHEN creating with it', () => {
                it('THEN throws an id already exists error AND creates nothing', async () => {
                    groups.isIdTaken.mockResolvedValue(true);

                    const act = useCase.create({ id: 'a', name: 'Food' });

                    await expect(act).rejects.toThrow(new IdAlreadyExistsError('a'));
                    expect(groups.isIdTaken).toHaveBeenCalledExactlyOnceWith('a');
                    expect(groups.create).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN a name that is taken', () => {
            describe('WHEN creating with it', () => {
                it('THEN throws a name already exists error AND creates nothing', async () => {
                    nameKeys.toFreeName.mockRejectedValue(
                        new NameAlreadyExistsError('category_group'),
                    );

                    const act = useCase.create({ name: 'Food' });

                    await expect(act).rejects.toThrow(new NameAlreadyExistsError('category_group'));
                    expect(groups.create).not.toHaveBeenCalled();
                });
            });
        });
    });

    describe('update', () => {
        describe('GIVEN no live record has that id', () => {
            describe('WHEN updating it', () => {
                it('THEN throws a not found error AND updates nothing', async () => {
                    groups.findById.mockResolvedValue(null);

                    const act = useCase.update('missing', { name: 'Meals' });

                    await expect(act).rejects.toThrow(
                        new NotFoundError({ resource: 'category_group' }),
                    );
                    expect(groups.update).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN a built-in record', () => {
            describe('WHEN updating it', () => {
                it('THEN throws a built-in record error AND updates nothing', async () => {
                    groups.findById.mockResolvedValue({ ...group, isSystem: true });

                    const act = useCase.update('a', { color: 'blue' });

                    await expect(act).rejects.toThrow(new BuiltInRecordError('category_group'));
                    expect(groups.update).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN a new name that is free', () => {
            describe('WHEN updating it', () => {
                it('THEN saves the free name AND its key, and nothing else', async () => {
                    groups.findById.mockResolvedValue(group);
                    groups.update.mockResolvedValue({ ...group, name: 'Meals' });

                    const result = await useCase.update('a', { name: 'Meals' });

                    expect(groups.findByNameKey).toHaveBeenCalledExactlyOnceWith('key of Meals');
                    expect(nameKeys.toFreeName).toHaveBeenCalledExactlyOnceWith(
                        'category_group',
                        'Meals',
                        expect.any(Function),
                        'a',
                    );
                    expect(groups.update).toHaveBeenCalledExactlyOnceWith('a', {
                        name: 'free Meals',
                        nameKey: 'key of Meals',
                    });
                    expect(result).toEqual({ ...group, name: 'Meals' });
                });
            });
        });

        describe('GIVEN the name of another record', () => {
            describe('WHEN updating it', () => {
                it('THEN throws a name already exists error AND updates nothing', async () => {
                    groups.findById.mockResolvedValue(group);
                    nameKeys.toFreeName.mockRejectedValue(
                        new NameAlreadyExistsError('category_group'),
                    );

                    const act = useCase.update('a', { name: 'Meals' });

                    await expect(act).rejects.toThrow(new NameAlreadyExistsError('category_group'));
                    expect(groups.update).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN the record is deleted while updating it', () => {
            describe('WHEN updating it', () => {
                it('THEN throws a not found error', async () => {
                    groups.findById.mockResolvedValue(group);
                    groups.update.mockResolvedValue(null);

                    const act = useCase.update('a', { color: 'blue' });

                    await expect(act).rejects.toThrow(
                        new NotFoundError({ resource: 'category_group' }),
                    );
                });
            });
        });
    });

    describe('getDeletionImpact', () => {
        describe('GIVEN a record with categories', () => {
            describe('WHEN getting its deletion impact', () => {
                it('THEN returns how many categories it has', async () => {
                    groups.findById.mockResolvedValue(group);
                    categories.countByGroup.mockResolvedValue(3);

                    const impact = await useCase.getDeletionImpact('a');

                    expect(categories.countByGroup).toHaveBeenCalledExactlyOnceWith('a');
                    expect(impact).toBe(3);
                });
            });
        });

        describe('GIVEN no live record has that id', () => {
            describe('WHEN getting its deletion impact', () => {
                it('THEN throws a not found error for that kind of record', async () => {
                    groups.findById.mockResolvedValue(null);

                    const act = useCase.getDeletionImpact('missing');

                    await expect(act).rejects.toThrow(
                        new NotFoundError({ resource: 'category_group' }),
                    );
                    expect(categories.countByGroup).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN a built-in record', () => {
            describe('WHEN getting its deletion impact', () => {
                it('THEN throws a built-in record error', async () => {
                    groups.findById.mockResolvedValue({ ...group, isSystem: true });

                    const act = useCase.getDeletionImpact('a');

                    await expect(act).rejects.toThrow(new BuiltInRecordError('category_group'));
                    expect(categories.countByGroup).not.toHaveBeenCalled();
                });
            });
        });
    });

    describe('delete', () => {
        describe('GIVEN a live record', () => {
            describe('WHEN deleting it', () => {
                it('THEN deletes it, moving its categories to the built-in record', async () => {
                    groups.findById.mockResolvedValue(group);
                    groups.deleteMovingCategories.mockResolvedValue(true);

                    await useCase.delete('a');

                    expect(groups.deleteMovingCategories).toHaveBeenCalledExactlyOnceWith(
                        'a',
                        UNGROUPED_ID,
                    );
                });
            });
        });

        describe('GIVEN no live record has that id', () => {
            describe('WHEN deleting it', () => {
                it('THEN throws a not found error for that kind of record', async () => {
                    groups.findById.mockResolvedValue(null);

                    const act = useCase.delete('missing');

                    await expect(act).rejects.toThrow(
                        new NotFoundError({ resource: 'category_group' }),
                    );
                    expect(groups.deleteMovingCategories).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN a built-in record', () => {
            describe('WHEN deleting it', () => {
                it('THEN throws a built-in record error', async () => {
                    groups.findById.mockResolvedValue({ ...group, isSystem: true });

                    const act = useCase.delete('a');

                    await expect(act).rejects.toThrow(new BuiltInRecordError('category_group'));
                    expect(groups.deleteMovingCategories).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN the record is deleted by another request meanwhile', () => {
            describe('WHEN deleting it', () => {
                it('THEN throws a not found error for that kind of record', async () => {
                    groups.findById.mockResolvedValue(group);
                    groups.deleteMovingCategories.mockResolvedValue(false);

                    const act = useCase.delete('a');

                    await expect(act).rejects.toThrow(
                        new NotFoundError({ resource: 'category_group' }),
                    );
                });
            });
        });
    });
});
