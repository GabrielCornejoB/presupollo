import { AppError } from './app-error.ts';

export class IdAlreadyExistsError extends AppError {
    constructor(id: string) {
        super('ID_ALREADY_EXISTS', 409, { id });
    }
}
