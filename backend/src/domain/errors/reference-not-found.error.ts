import type { RecordKind } from '../models/record-kind.model.ts';
import { AppError } from './app-error.ts';

// CAT-2: a record can only point at live records.
export class ReferenceNotFoundError extends AppError {
    constructor(resource: RecordKind, field: string) {
        const params = { resource };
        super('REFERENCE_NOT_FOUND', 422, params, { fields: [{ name: field, params }] });
    }
}
