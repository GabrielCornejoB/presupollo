export interface Env {
    port: number;
    databasePath: string;
    buildVersion: string;
    loadSampleData: boolean;
    apiDocs: boolean;
}

export class EnvParser {
    parse(source: Record<string, string | undefined>): Env {
        return {
            port: this.parsePort(source.PORT),
            databasePath: this.parseDatabasePath(source.DATABASE_PATH),
            buildVersion: this.parseBuildVersion(source.BUILD_VERSION),
            loadSampleData: this.parseBoolean('LOAD_SAMPLE_DATA', source.LOAD_SAMPLE_DATA),
            apiDocs: this.parseBoolean('API_DOCS', source.API_DOCS),
        };
    }

    private parseBuildVersion(value: string | undefined): string {
        if (value === undefined || value === '') return 'dev';
        return value;
    }

    private parseDatabasePath(value: string | undefined): string {
        if (value === undefined || value === '') return 'data/presupollo.db';
        return value;
    }

    private parseBoolean(name: string, value: string | undefined): boolean {
        if (value === undefined || value === '' || value === 'false') return false;
        if (value === 'true') return true;
        throw new Error(`${name} must be true or false, got "${value}"`);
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
