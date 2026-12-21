import type { Request, Response } from 'express';

import type { HealthUseCase } from '#domain/use-cases/health.use-case.ts';

import type { components } from '../api/schema.d.ts';

type HealthResponse = components['schemas']['Health'];

export class HealthHandler {
    private readonly health: HealthUseCase;

    constructor(health: HealthUseCase) {
        this.health = health;
    }

    get = async (_req: Request, res: Response) => {
        const health = await this.health.check();
        const body: HealthResponse = { status: 'up', ...health };
        res.json(body);
    };
}
