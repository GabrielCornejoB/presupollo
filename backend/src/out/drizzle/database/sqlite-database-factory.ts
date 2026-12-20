import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import Sqlite from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';

export class SqliteDatabaseFactory {
    open(path: string) {
        mkdirSync(dirname(path), { recursive: true });
        const client = new Sqlite(path);
        client.pragma('journal_mode = WAL');
        client.pragma('foreign_keys = ON');
        return drizzle({ client });
    }
}
