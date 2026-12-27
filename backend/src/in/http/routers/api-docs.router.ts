import { Router } from 'express';

import type { ApiDocsHandler } from '../handlers/api-docs.handler.ts';
import type { HttpRouter } from './app.ts';

export class ApiDocsRouter implements HttpRouter {
    readonly basePath = '/docs';
    readonly router = Router();

    constructor(handler: ApiDocsHandler) {
        this.router.get('/', handler.getPage);
        this.router.get('/openapi.yaml', handler.getContract);
    }
}
