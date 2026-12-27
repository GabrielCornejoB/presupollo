import { NameAlreadyExistsError } from '../errors/already-exists.error.ts';
import type { RecordKind } from '../models/record-kind.model.ts';

export class NameKeyService {
    toKey(name: string): string {
        return name.trim().replaceAll(/\s+/g, ' ').normalize('NFC').toLowerCase();
    }

    /** `ownId` is the record being edited, which can keep its own name. */
    async toFreeName(
        resource: RecordKind,
        name: string,
        findByNameKey: (nameKey: string) => Promise<{ id: string } | null>,
        ownId?: string,
    ): Promise<{ name: string; nameKey: string }> {
        const nameKey = this.toKey(name);
        const nameOwner = await findByNameKey(nameKey);
        if (nameOwner && nameOwner.id !== ownId) throw new NameAlreadyExistsError(resource);
        return { name: name.trim(), nameKey };
    }
}
