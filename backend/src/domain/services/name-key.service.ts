import { NameAlreadyExistsError } from '../errors/already-exists.error.ts';
import type { RecordKind } from '../models/record-kind.model.ts';

export class NameKeyService {
    toKey(name: string): string {
        return name.trim().replaceAll(/\s+/g, ' ').normalize('NFC').toLowerCase();
    }

    /** `ownId` is the record being edited, which can keep its own name. */
    checkIsFree(resource: RecordKind, nameOwner: { id: string } | null, ownId?: string): void {
        if (nameOwner && nameOwner.id !== ownId) throw new NameAlreadyExistsError(resource);
    }
}
