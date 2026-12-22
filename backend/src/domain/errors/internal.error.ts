import { AppError } from './app-error.ts';

export class InternalError extends AppError {
    constructor(options?: ErrorOptions) {
        super('INTERNAL_ERROR', 500, {}, options);
    }
}
