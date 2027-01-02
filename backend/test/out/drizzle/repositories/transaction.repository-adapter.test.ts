import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { TransactionDrizzleDao } from '#out/drizzle/daos/transaction.drizzle-dao.ts';
import type { Database } from '#out/drizzle/database/database.ts';
import type { TransactionEntity } from '#out/drizzle/entities/transaction.entity.ts';
import type { TransactionDrizzleMapper } from '#out/drizzle/mappers/transaction.mapper.ts';
import { TransactionRepositoryAdapter } from '#out/drizzle/repositories/transaction.repository-adapter.ts';

describe('TransactionRepositoryAdapter', () => {
    let db: Database;
    let dao: Mocked<TransactionDrizzleDao>;
    let mapper: Mocked<TransactionDrizzleMapper>;
    let entity: TransactionEntity;
    let adapter: TransactionRepositoryAdapter;

    beforeEach(() => {
        db = {} as any;
        dao = {
            findPage: vi.fn(),
            findById: vi.fn(),
            existsByIdIncludingDeleted: vi.fn(),
            insert: vi.fn(),
            update: vi.fn(),
            softDelete: vi.fn(),
            countByCategory: vi.fn(),
        } as any;
        mapper = { toDomain: vi.fn(), toRow: vi.fn(), toRowChanges: vi.fn() };
        mapper.toDomain.mockImplementation(({ id, date }) => ({ id: `model ${id}`, date }) as any);
        entity = { id: 'a', date: '2026-12-26' } as any;
        adapter = new TransactionRepositoryAdapter(db, dao, mapper);
    });

    describe('findPage', () => {
        describe('GIVEN more rows than the page holds', () => {
            describe('WHEN finding it', () => {
                it('THEN returns a full page AND the position of its last item', async () => {
                    const older: TransactionEntity = { id: 'b', date: '2026-12-25' } as any;
                    const oldest: TransactionEntity = { id: 'c', date: '2026-12-24' } as any;
                    dao.findPage.mockReturnValue([entity, older, oldest]);
                    const after = { date: '2026-12-27', id: 'z' };

                    const page = await adapter.findPage(
                        { dateTo: '2026-12-31' },
                        { size: 2, after },
                    );

                    expect(dao.findPage).toHaveBeenCalledExactlyOnceWith(
                        db,
                        { dateTo: '2026-12-31' },
                        { size: 3, after },
                    );
                    expect(page).toEqual({
                        items: [
                            { id: 'model a', date: '2026-12-26' },
                            { id: 'model b', date: '2026-12-25' },
                        ],
                        next: { date: '2026-12-25', id: 'model b' },
                    });
                });
            });
        });

        describe('GIVEN no more rows than the page holds', () => {
            describe('WHEN finding it', () => {
                it('THEN returns them with no next position', async () => {
                    dao.findPage.mockReturnValue([entity]);

                    const page = await adapter.findPage({}, { size: 1 });

                    expect(page).toEqual({
                        items: [{ id: 'model a', date: '2026-12-26' }],
                        next: null,
                    });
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
                    expect(model).toEqual({ id: 'model a', date: '2026-12-26' });
                });
            });
        });

        describe('GIVEN no row has that id', () => {
            describe('WHEN finding it', () => {
                it('THEN returns null', async () => {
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

    describe('create', () => {
        describe('GIVEN a new transaction', () => {
            describe('WHEN creating it', () => {
                it('THEN inserts it as a row AND returns the inserted one mapped', async () => {
                    mapper.toRow.mockReturnValue({ id: 'row' } as any);
                    dao.insert.mockReturnValue(entity);

                    const model = await adapter.create({ date: '2026-12-26' } as any);

                    expect(mapper.toRow).toHaveBeenCalledExactlyOnceWith({ date: '2026-12-26' });
                    expect(dao.insert).toHaveBeenCalledExactlyOnceWith(db, { id: 'row' });
                    expect(model).toEqual({ id: 'model a', date: '2026-12-26' });
                });
            });
        });
    });

    describe('update', () => {
        describe('GIVEN the row exists', () => {
            describe('WHEN updating it', () => {
                it('THEN applies the changes as columns AND returns the row mapped', async () => {
                    mapper.toRowChanges.mockReturnValue({ amountMinor: 1 });
                    dao.update.mockReturnValue(entity);

                    const model = await adapter.update('a', { date: '2026-12-26' });

                    expect(mapper.toRowChanges).toHaveBeenCalledExactlyOnceWith({
                        date: '2026-12-26',
                    });
                    expect(dao.update).toHaveBeenCalledExactlyOnceWith(db, 'a', {
                        amountMinor: 1,
                    });
                    expect(model).toEqual({ id: 'model a', date: '2026-12-26' });
                });
            });
        });

        describe('GIVEN no live row has that id', () => {
            describe('WHEN updating it', () => {
                it('THEN returns null', async () => {
                    const model = await adapter.update('missing', {});

                    expect(model).toBeNull();
                });
            });
        });
    });

    describe('delete', () => {
        describe('GIVEN a live row has that id', () => {
            describe('WHEN deleting it', () => {
                it('THEN soft deletes it AND returns true', async () => {
                    dao.softDelete.mockReturnValue(true);

                    const deleted = await adapter.delete('a');

                    expect(dao.softDelete).toHaveBeenCalledExactlyOnceWith(db, 'a');
                    expect(deleted).toBe(true);
                });
            });
        });
    });

    describe('countByCategory', () => {
        describe('GIVEN live rows that match', () => {
            describe('WHEN counting them', () => {
                it('THEN returns how many there are', async () => {
                    dao.countByCategory.mockReturnValue(3);

                    const total = await adapter.countByCategory('c1');

                    expect(dao.countByCategory).toHaveBeenCalledExactlyOnceWith(db, 'c1');
                    expect(total).toBe(3);
                });
            });
        });
    });
});
