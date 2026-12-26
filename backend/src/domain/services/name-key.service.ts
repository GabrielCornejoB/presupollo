export class NameKeyService {
    toKey(name: string): string {
        return name.trim().replaceAll(/\s+/g, ' ').normalize('NFC').toLowerCase();
    }
}
