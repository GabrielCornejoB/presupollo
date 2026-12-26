import type { RecordKind } from '../models/record-kind.model.ts';
import { AppError } from './app-error.ts';

export class IdAlreadyExistsError extends AppError {
    constructor(id: string) {
        super('ID_ALREADY_EXISTS', 409, { id });
    }
}

export class NameAlreadyExistsError extends AppError {
    constructor(resource: RecordKind) {
        const params = { resource };
        super('NAME_ALREADY_EXISTS', 409, params, { fields: [{ name: 'name', params }] });
    }
}
