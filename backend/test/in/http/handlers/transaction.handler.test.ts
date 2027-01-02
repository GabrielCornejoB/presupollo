import type { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { TransactionUseCase } from '#domain/use-cases/transaction.use-case.ts';
import { TransactionHandler } from '#in/http/handlers/transaction.handler.ts';
import type { TransactionHttpMapper } from '#in/http/mappers/transaction.mapper.ts';

describe('TransactionHandler', () => {
    let transactions: Mocked<TransactionUseCase>;
    let mapper: Mocked<TransactionHttpMapper>;
    let res: Mocked<Response>;
    let handler: TransactionHandler;

    beforeEach(() => {
        transactions = {
            list: vi.fn(),
            getById: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        } as any;
        mapper = {
            toFilters: vi.fn(),
            toPageRequest: vi.fn(),
            toPageResponse: vi.fn(),
            toResponse: vi.fn(),
        } as any;
        mapper.toResponse.mockImplementation(({ id }) => ({ id: `response ${id}` }) as any);
        res = { json: vi.fn(), status: vi.fn().mockReturnThis(), end: vi.fn() } as any;
        handler = new TransactionHandler(transactions, mapper);
    });

    describe('list', () => {
        describe('GIVEN a query', () => {
            describe('WHEN listing', () => {
                it('THEN lists with its filters and page AND responds with the page mapped', async () => {
                    const req: Request = { query: { pageSize: 10 } } as any;
                    mapper.toFilters.mockReturnValue({ dateFrom: '2026-12-01' });
                    mapper.toPageRequest.mockReturnValue({ size: 10 });
                    transactions.list.mockResolvedValue({ items: [], next: null });
                    mapper.toPageResponse.mockReturnValue({ items: [], nextPage: null });

                    await handler.list(req as any, res);

                    expect(transactions.list).toHaveBeenCalledExactlyOnceWith(
                        { dateFrom: '2026-12-01' },
                        { size: 10 },
                    );
                    expect(res.json).toHaveBeenCalledExactlyOnceWith({
                        items: [],
                        nextPage: null,
                    });
                });
            });
        });
    });

    describe('getById', () => {
        describe('GIVEN an id', () => {
            describe('WHEN getting it', () => {
                it('THEN responds with that transaction mapped', async () => {
                    const req: Request<{ id: string }> = { params: { id: 't1' } } as any;
                    transactions.getById.mockResolvedValue({ id: 't1' } as any);

                    await handler.getById(req, res);

                    expect(transactions.getById).toHaveBeenCalledExactlyOnceWith('t1');
                    expect(res.json).toHaveBeenCalledExactlyOnceWith({ id: 'response t1' });
                });
            });
        });
    });

    describe('create', () => {
        describe('GIVEN a valid body', () => {
            describe('WHEN creating', () => {
                it('THEN creates it from the body AND responds 201 with it mapped', async () => {
                    const req: Request = { body: { date: '2026-12-26' } } as any;
                    transactions.create.mockResolvedValue({ id: 't1' } as any);

                    await handler.create(req, res);

                    expect(transactions.create).toHaveBeenCalledExactlyOnceWith({
                        date: '2026-12-26',
                    });
                    expect(res.status).toHaveBeenCalledExactlyOnceWith(201);
                    expect(res.json).toHaveBeenCalledExactlyOnceWith({ id: 'response t1' });
                });
            });
        });
    });

    describe('update', () => {
        describe('GIVEN an id AND a valid body', () => {
            describe('WHEN updating', () => {
                it('THEN updates that record with the body AND responds with it mapped', async () => {
                    const req: Request<{ id: string }> = {
                        params: { id: 't1' },
                        body: { description: null },
                    } as any;
                    transactions.update.mockResolvedValue({ id: 't1' } as any);

                    await handler.update(req, res);

                    expect(transactions.update).toHaveBeenCalledExactlyOnceWith('t1', {
                        description: null,
                    });
                    expect(res.json).toHaveBeenCalledExactlyOnceWith({ id: 'response t1' });
                });
            });
        });
    });

    describe('delete', () => {
        describe('GIVEN an id', () => {
            describe('WHEN deleting it', () => {
                it('THEN deletes that record AND responds 204 with no body', async () => {
                    const req: Request<{ id: string }> = { params: { id: 't1' } } as any;

                    await handler.delete(req, res);

                    expect(transactions.delete).toHaveBeenCalledExactlyOnceWith('t1');
                    expect(res.status).toHaveBeenCalledExactlyOnceWith(204);
                    expect(res.end).toHaveBeenCalledOnce();
                });
            });
        });
    });
});
