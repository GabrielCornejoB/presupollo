import { AppError } from './app-error.ts';

export class NotFoundError extends AppError {
    readonly id = 'NOT_FOUND';
    readonly status = 404;
    readonly title = 'The resource was not found';

    constructor(resource: string) {
        super(`Nothing exists at ${resource}`);
    }
}
