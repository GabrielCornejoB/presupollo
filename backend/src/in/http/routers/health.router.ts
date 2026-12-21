import { Router } from 'express';

import type { HealthHandler } from '../handlers/health.handler.ts';
import type { HttpRouter } from './app.ts';

export class HealthRouter implements HttpRouter {
    readonly basePath = '/api/v1/health';
    readonly router = Router();

    constructor(handler: HealthHandler) {
        this.router.get('/', handler.get);
    }
}
