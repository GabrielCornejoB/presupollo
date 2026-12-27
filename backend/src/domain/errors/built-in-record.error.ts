import type { RecordKind } from '../models/record-kind.model.ts';
import { AppError } from './app-error.ts';

export class BuiltInRecordError extends AppError {
    constructor(resource: RecordKind) {
        super('BUILT_IN_RECORD', 409, { resource });
    }
}
