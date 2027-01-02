import { Router } from 'express';

import type { CategoryHandler } from '../handlers/category.handler.ts';
import type { HttpRouter } from './app.ts';

export class CategoryRouter implements HttpRouter {
    readonly basePath = '/api/v1/categories';
    readonly router = Router();

    constructor(handler: CategoryHandler) {
        this.router.get('/', handler.list);
        this.router.post('/', handler.create);
        this.router.patch('/:id', handler.update);
        this.router.get('/:id/deletion-impact', handler.getDeletionImpact);
        this.router.delete('/:id', handler.delete);
    }
}
