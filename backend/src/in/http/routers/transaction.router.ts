import { Router } from 'express';

import type { TransactionHandler } from '../handlers/transaction.handler.ts';
import type { HttpRouter } from './app.ts';

export class TransactionRouter implements HttpRouter {
    readonly basePath = '/api/v1/transactions';
    readonly router = Router();

    constructor(handler: TransactionHandler) {
        this.router.get('/', handler.list);
        this.router.post('/', handler.create);
        this.router.get('/:id', handler.getById);
        this.router.patch('/:id', handler.update);
        this.router.delete('/:id', handler.delete);
    }
}
