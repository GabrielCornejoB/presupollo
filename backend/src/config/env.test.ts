import { describe, expect, it } from 'vitest';

import { EnvParser } from './env.ts';

describe('EnvParser', () => {
    const parser = new EnvParser();

    it('listens on port 3000 when PORT is not set', () => {
        expect(parser.parse({})).toEqual({ port: 3000 });
    });

    it('reads PORT', () => {
        expect(parser.parse({ PORT: '8080' })).toEqual({ port: 8080 });
    });

    it.each(['abc', '0', '1.5', '70000'])('rejects PORT=%s', (PORT) => {
        expect(() => parser.parse({ PORT })).toThrow('PORT must be');
    });
});
