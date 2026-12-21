import { beforeEach, describe, expect, it } from 'vitest';

import { EnvParser } from './env.ts';

describe('EnvParser', () => {
    let parser: EnvParser;

    beforeEach(() => {
        parser = new EnvParser();
    });

    describe('parse', () => {
        describe('GIVEN no variables are set', () => {
            describe('WHEN parsing', () => {
                it('THEN uses the defaults', () => {
                    const source = {};

                    const env = parser.parse(source);

                    expect(env).toEqual({
                        port: 3000,
                        databasePath: 'data/presupollo.db',
                        buildVersion: 'dev',
                    });
                });
            });
        });

        describe('GIVEN variables set to empty strings', () => {
            describe('WHEN parsing', () => {
                it('THEN treats them as unset', () => {
                    const source = { PORT: '', DATABASE_PATH: '', BUILD_VERSION: '' };

                    const env = parser.parse(source);

                    expect(env).toEqual({
                        port: 3000,
                        databasePath: 'data/presupollo.db',
                        buildVersion: 'dev',
                    });
                });
            });
        });

        describe('GIVEN every variable is set', () => {
            describe('WHEN parsing', () => {
                it('THEN reads their values', () => {
                    const source = {
                        PORT: '8080',
                        DATABASE_PATH: '/data/app.db',
                        BUILD_VERSION: 'abc1234',
                    };

                    const env = parser.parse(source);

                    expect(env).toEqual({
                        port: 8080,
                        databasePath: '/data/app.db',
                        buildVersion: 'abc1234',
                    });
                });
            });
        });

        describe('GIVEN a PORT that is not a valid port number', () => {
            describe('WHEN parsing', () => {
                it('THEN throws', () => {
                    const source = { PORT: '70000' };

                    const act = () => parser.parse(source);

                    expect(act).toThrow('PORT must be an integer between 1 and 65535');
                });
            });
        });
    });
});
