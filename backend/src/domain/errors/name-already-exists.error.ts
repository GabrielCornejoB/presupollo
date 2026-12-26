import type { RecordKind } from '../models/record-kind.model.ts';
import { AppError } from './app-error.ts';

// CAT-1, CAT-3: names are unique among live records of their kind.
export class NameAlreadyExistsError extends AppError {
    constructor(resource: RecordKind) {
        const params = { resource };
        super('NAME_ALREADY_EXISTS', 409, params, { fields: [{ name: 'name', params }] });
    }
}
