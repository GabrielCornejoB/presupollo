import type { RecordKind } from '../models/record-kind.model.ts';
import { AppError } from './app-error.ts';

export type MissingResource = { resource: 'path'; path: string } | { resource: RecordKind };

export class NotFoundError extends AppError {
    constructor(missing: MissingResource) {
        super('NOT_FOUND', 404, { ...missing });
    }
}

export interface MissingReference {
    resource: RecordKind;
    field: string;
}

export class ReferenceNotFoundError extends AppError {
    constructor(...missing: [MissingReference, ...MissingReference[]]) {
        const fields = missing.map(({ resource, field }) => ({
            name: field,
            params: { resource },
        }));
        super('REFERENCE_NOT_FOUND', 422, { resource: missing[0].resource }, { fields });
    }
}
