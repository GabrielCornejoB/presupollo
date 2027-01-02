import type { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { CategoryGroup } from '#domain/models/category-group.model.ts';
import type { CategoryGroupUseCase } from '#domain/use-cases/category-group.use-case.ts';
import { CategoryGroupHandler } from '#in/http/handlers/category-group.handler.ts';
import type { CategoryGroupHttpMapper } from '#in/http/mappers/category-group.mapper.ts';

describe('CategoryGroupHandler', () => {
    let groups: Mocked<CategoryGroupUseCase>;
    let mapper: Mocked<CategoryGroupHttpMapper>;
    let res: Mocked<Response>;
    let handler: CategoryGroupHandler;

    beforeEach(() => {
        groups = {
            list: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            getDeletionImpact: vi.fn(),
            delete: vi.fn(),
        } as any;
        mapper = { toResponse: vi.fn() };
        mapper.toResponse.mockImplementation(({ id }) => ({ id: `response ${id}` }) as any);
        res = { json: vi.fn(), status: vi.fn().mockReturnThis(), end: vi.fn() } as any;
        handler = new CategoryGroupHandler(groups, mapper);
    });

    describe('list', () => {
        describe('GIVEN some records', () => {
            describe('WHEN listing them', () => {
                it('THEN responds with every one of them mapped, inside items', async () => {
                    const records: CategoryGroup[] = [{ id: 'a' }, { id: 'b' }] as any;
                    groups.list.mockResolvedValue(records);

                    await handler.list({} as any, res);

                    expect(res.json).toHaveBeenCalledExactlyOnceWith({
                        items: [{ id: 'response a' }, { id: 'response b' }],
                    });
                });
            });
        });
    });

    describe('create', () => {
        describe('GIVEN a valid body', () => {
            describe('WHEN creating', () => {
                it('THEN creates it from the body AND responds 201 with it mapped', async () => {
                    const req: Request = { body: { name: 'Food' } } as any;
                    groups.create.mockResolvedValue({ id: 'a' } as any);

                    await handler.create(req, res);

                    expect(groups.create).toHaveBeenCalledExactlyOnceWith({ name: 'Food' });
                    expect(res.status).toHaveBeenCalledExactlyOnceWith(201);
                    expect(res.json).toHaveBeenCalledExactlyOnceWith({ id: 'response a' });
                });
            });
        });
    });

    describe('update', () => {
        describe('GIVEN an id AND a valid body', () => {
            describe('WHEN updating', () => {
                it('THEN updates that record with the body AND responds with it mapped', async () => {
                    const req: Request<{ id: string }> = {
                        params: { id: 'a' },
                        body: { name: 'Food' },
                    } as any;
                    groups.update.mockResolvedValue({ id: 'a' } as any);

                    await handler.update(req, res);

                    expect(groups.update).toHaveBeenCalledExactlyOnceWith('a', { name: 'Food' });
                    expect(res.json).toHaveBeenCalledExactlyOnceWith({ id: 'response a' });
                });
            });
        });
    });

    describe('getDeletionImpact', () => {
        describe('GIVEN an id', () => {
            describe('WHEN getting its deletion impact', () => {
                it('THEN responds with the count for that record', async () => {
                    const req: Request<{ id: string }> = { params: { id: 'a' } } as any;
                    groups.getDeletionImpact.mockResolvedValue(3);

                    await handler.getDeletionImpact(req, res);

                    expect(groups.getDeletionImpact).toHaveBeenCalledExactlyOnceWith('a');
                    expect(res.json).toHaveBeenCalledExactlyOnceWith({ categoryCount: 3 });
                });
            });
        });
    });

    describe('delete', () => {
        describe('GIVEN an id', () => {
            describe('WHEN deleting it', () => {
                it('THEN deletes that record AND responds 204 with no body', async () => {
                    const req: Request<{ id: string }> = { params: { id: 'a' } } as any;

                    await handler.delete(req, res);

                    expect(groups.delete).toHaveBeenCalledExactlyOnceWith('a');
                    expect(res.status).toHaveBeenCalledExactlyOnceWith(204);
                    expect(res.end).toHaveBeenCalledOnce();
                });
            });
        });
    });
});
