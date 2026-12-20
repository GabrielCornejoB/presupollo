export interface Env {
    port: number;
    databasePath: string;
}

export class EnvParser {
    parse(source: Record<string, string | undefined>): Env {
        return {
            port: this.parsePort(source.PORT),
            databasePath: this.parseDatabasePath(source.DATABASE_PATH),
        };
    }

    private parseDatabasePath(value: string | undefined): string {
        if (value === undefined || value === '') return 'data/presupollo.db';
        return value;
    }

    private parsePort(value: string | undefined): number {
        if (value === undefined || value === '') return 3000;
        const port = Number(value);
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
            throw new Error(`PORT must be an integer between 1 and 65535, got "${value}"`);
        }
        return port;
    }
}
