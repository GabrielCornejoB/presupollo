import type { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { Category } from '#domain/models/category.model.ts';
import type { CategoryUseCase } from '#domain/use-cases/category.use-case.ts';
import { CategoryHandler } from '#in/http/handlers/category.handler.ts';
import type { CategoryHttpMapper } from '#in/http/mappers/category.mapper.ts';

describe('CategoryHandler', () => {
    let categories: Mocked<CategoryUseCase>;
    let mapper: Mocked<CategoryHttpMapper>;
    let res: Mocked<Response>;
    let handler: CategoryHandler;

    beforeEach(() => {
        categories = { list: vi.fn(), create: vi.fn(), update: vi.fn() } as any;
        mapper = { toResponse: vi.fn() };
        mapper.toResponse.mockImplementation(({ id }) => ({ id: `response ${id}` }) as any);
        res = { json: vi.fn(), status: vi.fn().mockReturnThis() } as any;
        handler = new CategoryHandler(categories, mapper);
    });

    describe('list', () => {
        describe('GIVEN some records', () => {
            describe('WHEN listing them', () => {
                it('THEN responds with every one of them mapped, inside items', async () => {
                    const records: Category[] = [{ id: 'a' }, { id: 'b' }] as any;
                    categories.list.mockResolvedValue(records);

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
                    categories.create.mockResolvedValue({ id: 'a' } as any);

                    await handler.create(req, res);

                    expect(categories.create).toHaveBeenCalledExactlyOnceWith({ name: 'Food' });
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
                    categories.update.mockResolvedValue({ id: 'a' } as any);

                    await handler.update(req, res);

                    expect(categories.update).toHaveBeenCalledExactlyOnceWith('a', {
                        name: 'Food',
                    });
                    expect(res.json).toHaveBeenCalledExactlyOnceWith({ id: 'response a' });
                });
            });
        });
    });
});
