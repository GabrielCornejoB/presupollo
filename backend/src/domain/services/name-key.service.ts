export class NameKeyService {
    /** CAT-1, CAT-3: two names with the same key are the same name. Accents count. */
    toKey(name: string): string {
        return name.trim().replaceAll(/\s+/g, ' ').normalize('NFC').toLowerCase();
    }
}
