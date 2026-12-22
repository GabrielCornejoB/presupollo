import { AppError } from './app-error.ts';

export class NotFoundError extends AppError {
    constructor(resource: string) {
        super('NOT_FOUND', 404, { resource });
    }
}
