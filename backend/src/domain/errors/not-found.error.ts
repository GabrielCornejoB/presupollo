import type { RecordKind } from '../models/record-kind.model.ts';
import { AppError } from './app-error.ts';

export type MissingResource = { resource: 'path'; path: string } | { resource: RecordKind };

export class NotFoundError extends AppError {
    constructor(missing: MissingResource) {
        super('NOT_FOUND', 404, { ...missing });
    }
}

export class ReferenceNotFoundError extends AppError {
    constructor(resource: RecordKind, field: string) {
        const params = { resource };
        super('REFERENCE_NOT_FOUND', 422, params, { fields: [{ name: field, params }] });
    }
}
