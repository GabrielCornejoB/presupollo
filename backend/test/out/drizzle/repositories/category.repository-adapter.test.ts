import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { NewCategory } from '#domain/ports/category.repository.ts';
import type { CategoryDrizzleDao } from '#out/drizzle/daos/category.drizzle-dao.ts';
import type { TransactionDrizzleDao } from '#out/drizzle/daos/transaction.drizzle-dao.ts';
import type { Database } from '#out/drizzle/database/database.ts';
import type { CategoryEntity } from '#out/drizzle/entities/category.entity.ts';
import type { CategoryDrizzleMapper } from '#out/drizzle/mappers/category.mapper.ts';
import { CategoryRepositoryAdapter } from '#out/drizzle/repositories/category.repository-adapter.ts';

describe('CategoryRepositoryAdapter', () => {
    let tx: Database;
    let db: Mocked<Database>;
    let dao: Mocked<CategoryDrizzleDao>;
    let transactionDao: Mocked<TransactionDrizzleDao>;
    let mapper: Mocked<CategoryDrizzleMapper>;
    let entity: CategoryEntity;
    let adapter: CategoryRepositoryAdapter;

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
            countByGroup: vi.fn(),
            softDelete: vi.fn(),
        } as any;
        transactionDao = { moveToCategory: vi.fn() } as any;
        mapper = { toDomain: vi.fn() };
        mapper.toDomain.mockImplementation(({ id }) => ({ id: `model ${id}` }) as any);
        entity = { id: 'a' } as any;
        adapter = new CategoryRepositoryAdapter(db, dao, transactionDao, mapper);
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
                    const data: NewCategory = { name: 'Food', nameKey: 'food' } as any;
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

    describe('countByGroup', () => {
        describe('GIVEN live rows that match', () => {
            describe('WHEN counting them', () => {
                it('THEN returns how many there are', async () => {
                    dao.countByGroup.mockReturnValue(3);

                    const total = await adapter.countByGroup('g1');

                    expect(dao.countByGroup).toHaveBeenCalledExactlyOnceWith(db, 'g1');
                    expect(total).toBe(3);
                });
            });
        });
    });

    describe('deleteMovingTransactions', () => {
        describe('GIVEN a live row has that id', () => {
            describe('WHEN deleting it', () => {
                it('THEN moves its transactions AND soft deletes it in one transaction AND returns true', async () => {
                    dao.softDelete.mockReturnValue(true);

                    const deleted = await adapter.deleteMovingTransactions('a', 'target');

                    expect(db.transaction).toHaveBeenCalledOnce();
                    expect(transactionDao.moveToCategory).toHaveBeenCalledExactlyOnceWith(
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
                    transactionDao.moveToCategory.mockImplementation(() => {
                        throw new Error('disk I/O error');
                    });

                    const act = adapter.deleteMovingTransactions('a', 'target');

                    await expect(act).rejects.toThrow('disk I/O error');
                    expect(dao.softDelete).not.toHaveBeenCalled();
                });
            });
        });
    });
});
