import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import { IdAlreadyExistsError, NameAlreadyExistsError } from '../errors/already-exists.error.ts';
import { BuiltInRecordError } from '../errors/built-in-record.error.ts';
import { NotFoundError } from '../errors/not-found.error.ts';
import { SELECTABLE_COLORS, type CategoryGroup } from '../models/category-group.model.ts';
import type { CategoryGroupRepository } from '../ports/category-group.repository.ts';
import type { NameKeyService } from '../services/name-key.service.ts';
import { CategoryGroupUseCase } from './category-group.use-case.ts';

describe('CategoryGroupUseCase', () => {
    let groups: Mocked<CategoryGroupRepository>;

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
        };

        nameKeys = { toKey: vi.fn(), checkIsFree: vi.fn() };
        nameKeys.toKey.mockImplementation((name) => `key of ${name.trim().toLowerCase()}`);
        group = {
            id: 'a',
            name: 'Food',
            color: 'red',
            isSystem: false,
            createdAt: '2026-12-26T10:00:00.000Z',
            updatedAt: '2026-12-26T10:00:00.000Z',
            version: 1,
        };
        useCase = new CategoryGroupUseCase(groups, nameKeys);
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
                it('THEN saves the trimmed name, its key AND the color', async () => {
                    groups.isIdTaken.mockResolvedValue(false);
                    groups.findByNameKey.mockResolvedValue(null);
                    groups.create.mockResolvedValue(group);

                    const result = await useCase.create({ id: 'a', name: ' Food ', color: 'red' });

                    expect(groups.findByNameKey).toHaveBeenCalledExactlyOnceWith('key of food');
                    expect(nameKeys.checkIsFree).toHaveBeenCalledExactlyOnceWith(
                        'category_group',
                        null,
                    );
                    expect(groups.create).toHaveBeenCalledExactlyOnceWith({
                        id: 'a',
                        name: 'Food',
                        nameKey: 'key of food',
                        color: 'red',
                    });
                    expect(result).toEqual(group);
                });
            });
        });

        describe('GIVEN no color AND groups that use some', () => {
            describe('WHEN creating the group', () => {
                it('THEN gives it the first color no group uses', async () => {
                    groups.findByNameKey.mockResolvedValue(null);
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
                    groups.findByNameKey.mockResolvedValue(null);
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
                    groups.findByNameKey.mockResolvedValue(group);
                    nameKeys.checkIsFree.mockImplementation(() => {
                        throw new NameAlreadyExistsError('category_group');
                    });

                    const act = useCase.create({ name: 'Food' });

                    await expect(act).rejects.toThrow(new NameAlreadyExistsError('category_group'));
                    expect(nameKeys.checkIsFree).toHaveBeenCalledExactlyOnceWith(
                        'category_group',
                        group,
                    );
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
                it('THEN saves the trimmed name AND its key, and nothing else', async () => {
                    groups.findById.mockResolvedValue(group);
                    groups.findByNameKey.mockResolvedValue(null);
                    groups.update.mockResolvedValue({ ...group, name: 'Meals' });

                    const result = await useCase.update('a', { name: ' Meals ' });

                    expect(groups.findByNameKey).toHaveBeenCalledExactlyOnceWith('key of meals');
                    expect(nameKeys.checkIsFree).toHaveBeenCalledExactlyOnceWith(
                        'category_group',
                        null,
                        'a',
                    );
                    expect(groups.update).toHaveBeenCalledExactlyOnceWith('a', {
                        name: 'Meals',
                        nameKey: 'key of meals',
                    });
                    expect(result).toEqual({ ...group, name: 'Meals' });
                });
            });
        });

        describe('GIVEN the name of another record', () => {
            describe('WHEN updating it', () => {
                it('THEN throws a name already exists error AND updates nothing', async () => {
                    const nameOwner = { ...group, id: 'b' };
                    groups.findById.mockResolvedValue(group);
                    groups.findByNameKey.mockResolvedValue(nameOwner);
                    nameKeys.checkIsFree.mockImplementation(() => {
                        throw new NameAlreadyExistsError('category_group');
                    });

                    const act = useCase.update('a', { name: 'Meals' });

                    await expect(act).rejects.toThrow(new NameAlreadyExistsError('category_group'));
                    expect(nameKeys.checkIsFree).toHaveBeenCalledExactlyOnceWith(
                        'category_group',
                        nameOwner,
                        'a',
                    );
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
});
