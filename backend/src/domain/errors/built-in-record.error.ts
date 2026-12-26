import type { RecordKind } from '../models/record-kind.model.ts';
import { AppError } from './app-error.ts';

// CAT-1c, CAT-3a: Uncategorized and Ungrouped always stay as they are.
export class BuiltInRecordError extends AppError {
    constructor(resource: RecordKind) {
        super('BUILT_IN_RECORD', 409, { resource });
    }
}
