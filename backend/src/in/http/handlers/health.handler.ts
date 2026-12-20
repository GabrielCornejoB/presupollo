import type { Request, Response } from 'express';

import type { HealthUseCase } from '#domain/use-cases/health.use-case.ts';

import type { HealthHttpMapper } from '../mappers/health.http-mapper.ts';

export class HealthHandler {
    private readonly health: HealthUseCase;
    private readonly mapper: HealthHttpMapper;

    constructor(health: HealthUseCase, mapper: HealthHttpMapper) {
        this.health = health;
        this.mapper = mapper;
    }

    get = async (_req: Request, res: Response) => {
        const health = await this.health.check();
        res.json(this.mapper.toResponse(health));
    };
}
