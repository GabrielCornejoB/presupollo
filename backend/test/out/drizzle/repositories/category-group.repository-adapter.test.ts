import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { NewCategoryGroup } from '#domain/ports/category-group.repository.ts';
import type { CategoryGroupDrizzleDao } from '#out/drizzle/daos/category-group.drizzle-dao.ts';
import type { CategoryDrizzleDao } from '#out/drizzle/daos/category.drizzle-dao.ts';
import type { Database } from '#out/drizzle/database/database.ts';
import type { CategoryGroupEntity } from '#out/drizzle/entities/category-group.entity.ts';
import type { CategoryGroupDrizzleMapper } from '#out/drizzle/mappers/category-group.mapper.ts';
import { CategoryGroupRepositoryAdapter } from '#out/drizzle/repositories/category-group.repository-adapter.ts';

describe('CategoryGroupRepositoryAdapter', () => {
    let tx: Database;
    let db: Mocked<Database>;
    let dao: Mocked<CategoryGroupDrizzleDao>;
    let categoryDao: Mocked<CategoryDrizzleDao>;
    let mapper: Mocked<CategoryGroupDrizzleMapper>;
    let entity: CategoryGroupEntity;
    let adapter: CategoryGroupRepositoryAdapter;

    beforeEach(() => {
        tx = {} as any;
        db = { transaction: vi.fn((run: (tx: Database) => unknown) => run(tx)) } as any;
        dao = {
            findAll: vi.fn(),
            findById: vi.fn(),
            existsByIdIncludingDeleted: vi.fn(),
            findByNameKey: vi.fn(),
            insert: vi.fn(),
            update: vi.fn(),
            softDelete: vi.fn(),
        } as any;
        categoryDao = { moveToGroup: vi.fn() } as any;
        mapper = { toDomain: vi.fn() };
        mapper.toDomain.mockImplementation(({ id }) => ({ id: `model ${id}` }) as any);
        entity = { id: 'a' } as any;
        adapter = new CategoryGroupRepositoryAdapter(db, dao, categoryDao, mapper);
    });

    describe('findAll', () => {
        describe('GIVEN some rows', () => {
            describe('WHEN finding all', () => {
                it('THEN returns every one of them mapped', async () => {
                    dao.findAll.mockReturnValue([entity]);

                    const models = await adapter.findAll();

                    expect(dao.findAll).toHaveBeenCalledExactlyOnceWith(db);
                    expect(models).toEqual([{ id: 'model a' }]);
                });
            });
        });
    });

    describe('findById', () => {
        describe('GIVEN the row exists', () => {
            describe('WHEN finding it', () => {
                it('THEN returns it mapped', async () => {
                    dao.findById.mockReturnValue(entity);

                    const model = await adapter.findById('a');

                    expect(dao.findById).toHaveBeenCalledExactlyOnceWith(db, 'a');
                    expect(model).toEqual({ id: 'model a' });
                });
            });
        });

        describe('GIVEN no row has that id', () => {
            describe('WHEN finding it', () => {
                it('THEN returns null', async () => {
                    dao.findById.mockReturnValue(undefined);

                    const model = await adapter.findById('missing');

                    expect(model).toBeNull();
                });
            });
        });
    });

    describe('isIdTaken', () => {
        describe('GIVEN a row, deleted or not, has that id', () => {
            describe('WHEN checking the id', () => {
                it('THEN returns true, counting deleted rows', async () => {
                    dao.existsByIdIncludingDeleted.mockReturnValue(true);

                    const taken = await adapter.isIdTaken('a');

                    expect(dao.existsByIdIncludingDeleted).toHaveBeenCalledExactlyOnceWith(db, 'a');
                    expect(taken).toBe(true);
                });
            });
        });
    });

    describe('findByNameKey', () => {
        describe('GIVEN a live row has that name key', () => {
            describe('WHEN finding it', () => {
                it('THEN returns it mapped', async () => {
                    dao.findByNameKey.mockReturnValue(entity);

                    const model = await adapter.findByNameKey('food');

                    expect(dao.findByNameKey).toHaveBeenCalledExactlyOnceWith(db, 'food');
                    expect(model).toEqual({ id: 'model a' });
                });
            });
        });

        describe('GIVEN no live row has that name key', () => {
            describe('WHEN finding it', () => {
                it('THEN returns null', async () => {
                    dao.findByNameKey.mockReturnValue(undefined);

                    const model = await adapter.findByNameKey('food');

                    expect(model).toBeNull();
                });
            });
        });
    });

    describe('create', () => {
        describe('GIVEN a new record', () => {
            describe('WHEN creating it', () => {
                it('THEN inserts it AND returns the inserted row mapped', async () => {
                    const data: NewCategoryGroup = { name: 'Food', nameKey: 'food' } as any;
                    dao.insert.mockReturnValue(entity);

                    const model = await adapter.create(data);

                    expect(dao.insert).toHaveBeenCalledExactlyOnceWith(db, data);
                    expect(model).toEqual({ id: 'model a' });
                });
            });
        });

        describe('GIVEN the insert fails', () => {
            describe('WHEN creating it', () => {
                it('THEN rejects with that error', async () => {
                    dao.insert.mockImplementation(() => {
                        throw new Error('disk I/O error');
                    });

                    const act = adapter.create({} as any);

                    await expect(act).rejects.toThrow('disk I/O error');
                });
            });
        });
    });

    describe('update', () => {
        describe('GIVEN the row exists', () => {
            describe('WHEN updating it', () => {
                it('THEN applies the changes AND returns the updated row mapped', async () => {
                    const changes = { name: 'Food', nameKey: 'food' };
                    dao.update.mockReturnValue(entity);

                    const model = await adapter.update('a', changes);

                    expect(dao.update).toHaveBeenCalledExactlyOnceWith(db, 'a', changes);
                    expect(model).toEqual({ id: 'model a' });
                });
            });
        });

        describe('GIVEN no live row has that id', () => {
            describe('WHEN updating it', () => {
                it('THEN returns null', async () => {
                    dao.update.mockReturnValue(undefined);

                    const model = await adapter.update('missing', {});

                    expect(model).toBeNull();
                });
            });
        });
    });

    describe('deleteMovingCategories', () => {
        describe('GIVEN a live row has that id', () => {
            describe('WHEN deleting it', () => {
                it('THEN moves its categories AND soft deletes it in one transaction AND returns true', async () => {
                    dao.softDelete.mockReturnValue(true);

                    const deleted = await adapter.deleteMovingCategories('a', 'target');

                    expect(db.transaction).toHaveBeenCalledOnce();
                    expect(categoryDao.moveToGroup).toHaveBeenCalledExactlyOnceWith(
                        tx,
                        'a',
                        'target',
                    );
                    expect(dao.softDelete).toHaveBeenCalledExactlyOnceWith(tx, 'a');
                    expect(deleted).toBe(true);
                });
            });
        });

        describe('GIVEN the move fails', () => {
            describe('WHEN deleting it', () => {
                it('THEN rejects with that error AND deletes nothing', async () => {
                    categoryDao.moveToGroup.mockImplementation(() => {
                        throw new Error('disk I/O error');
                    });

                    const act = adapter.deleteMovingCategories('a', 'target');

                    await expect(act).rejects.toThrow('disk I/O error');
                    expect(dao.softDelete).not.toHaveBeenCalled();
                });
            });
        });
    });
});
