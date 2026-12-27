import { Router } from 'express';

import type { PaymentMethodHandler } from '../handlers/payment-method.handler.ts';
import type { HttpRouter } from './app.ts';

export class PaymentMethodRouter implements HttpRouter {
    readonly basePath = '/api/v1/payment-methods';
    readonly router = Router();

    constructor(handler: PaymentMethodHandler) {
        this.router.get('/', handler.list);
    }
}
