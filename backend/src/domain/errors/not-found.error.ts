import type { RecordKind } from '../models/record-kind.model.ts';
import { AppError } from './app-error.ts';

export type MissingResource = { resource: 'path'; path: string } | { resource: RecordKind };

export class NotFoundError extends AppError {
    constructor(missing: MissingResource) {
        super('NOT_FOUND', 404, { ...missing });
    }
}
