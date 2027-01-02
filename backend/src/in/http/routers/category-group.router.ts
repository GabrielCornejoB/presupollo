import { Router } from 'express';

import type { CategoryGroupHandler } from '../handlers/category-group.handler.ts';
import type { HttpRouter } from './app.ts';

export class CategoryGroupRouter implements HttpRouter {
    readonly basePath = '/api/v1/category-groups';
    readonly router = Router();

    constructor(handler: CategoryGroupHandler) {
        this.router.get('/', handler.list);
        this.router.post('/', handler.create);
        this.router.patch('/:id', handler.update);
        this.router.get('/:id/deletion-impact', handler.getDeletionImpact);
        this.router.delete('/:id', handler.delete);
    }
}
