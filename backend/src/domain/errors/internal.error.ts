import { AppError } from './app-error.ts';

export class InternalError extends AppError {
    readonly id = 'INTERNAL_ERROR';
    readonly status = 500;
    readonly title = 'Something went wrong on the server';

    constructor(options?: ErrorOptions) {
        super('The server could not handle the request. Try again later.', options);
    }
}
