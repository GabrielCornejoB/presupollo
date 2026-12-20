import { describe, expect, it } from 'vitest';

import { EnvParser } from './env.ts';

describe('EnvParser', () => {
    const parser = new EnvParser();

    it('uses the defaults when nothing is set', () => {
        expect(parser.parse({})).toEqual({ port: 3000, databasePath: 'data/presupollo.db' });
    });

    it('reads PORT', () => {
        expect(parser.parse({ PORT: '8080' }).port).toBe(8080);
    });

    it.each(['abc', '0', '1.5', '70000'])('rejects PORT=%s', (PORT) => {
        expect(() => parser.parse({ PORT })).toThrow('PORT must be');
    });

    it('reads DATABASE_PATH', () => {
        expect(parser.parse({ DATABASE_PATH: '/data/app.db' }).databasePath).toBe('/data/app.db');
    });

    it('uses the default database path when DATABASE_PATH is empty', () => {
        expect(parser.parse({ DATABASE_PATH: '' }).databasePath).toBe('data/presupollo.db');
    });
});
