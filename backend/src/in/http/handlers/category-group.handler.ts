import type { Request, Response } from 'express';

import type { CategoryGroupUseCase } from '#domain/use-cases/category-group.use-case.ts';

import type { components } from '../api/schema.d.ts';
import type { CategoryGroupHttpMapper } from '../mappers/category-group.mapper.ts';

type ListResponse = components['schemas']['CategoryGroupList'];
type CreateBody = components['schemas']['CreateCategoryGroup'];
type UpdateBody = components['schemas']['UpdateCategoryGroup'];

export class CategoryGroupHandler {
    private readonly groups: CategoryGroupUseCase;
    private readonly mapper: CategoryGroupHttpMapper;

    constructor(groups: CategoryGroupUseCase, mapper: CategoryGroupHttpMapper) {
        this.groups = groups;
        this.mapper = mapper;
    }

    list = async (_req: Request, res: Response) => {
        const groups = await this.groups.list();
        const body: ListResponse = { items: groups.map((group) => this.mapper.toResponse(group)) };
        res.json(body);
    };

    create = async (req: Request<unknown, unknown, CreateBody>, res: Response) => {
        const group = await this.groups.create(req.body);
        res.status(201).json(this.mapper.toResponse(group));
    };

    update = async (req: Request<{ id: string }, unknown, UpdateBody>, res: Response) => {
        const group = await this.groups.update(req.params.id, req.body);
        res.json(this.mapper.toResponse(group));
    };
}
