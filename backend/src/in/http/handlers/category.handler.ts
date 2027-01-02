import type { Request, Response } from 'express';

import type { CategoryUseCase } from '#domain/use-cases/category.use-case.ts';

import type { components } from '../api/schema.d.ts';
import type { CategoryHttpMapper } from '../mappers/category.mapper.ts';

type ListResponse = components['schemas']['CategoryList'];
type CreateBody = components['schemas']['CreateCategory'];
type UpdateBody = components['schemas']['UpdateCategory'];
type ImpactResponse = components['schemas']['CategoryDeletionImpact'];

export class CategoryHandler {
    private readonly categories: CategoryUseCase;
    private readonly mapper: CategoryHttpMapper;

    constructor(categories: CategoryUseCase, mapper: CategoryHttpMapper) {
        this.categories = categories;
        this.mapper = mapper;
    }

    list = async (_req: Request, res: Response) => {
        const categories = await this.categories.list();
        const body: ListResponse = {
            items: categories.map((category) => this.mapper.toResponse(category)),
        };
        res.json(body);
    };

    create = async (req: Request<unknown, unknown, CreateBody>, res: Response) => {
        const category = await this.categories.create(req.body);
        res.status(201).json(this.mapper.toResponse(category));
    };

    update = async (req: Request<{ id: string }, unknown, UpdateBody>, res: Response) => {
        const category = await this.categories.update(req.params.id, req.body);
        res.json(this.mapper.toResponse(category));
    };

    getDeletionImpact = async (req: Request<{ id: string }>, res: Response) => {
        const body: ImpactResponse = {
            transactionCount: await this.categories.getDeletionImpact(req.params.id),
        };
        res.json(body);
    };

    delete = async (req: Request<{ id: string }>, res: Response) => {
        await this.categories.delete(req.params.id);
        res.status(204).end();
    };
}
