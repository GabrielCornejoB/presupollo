import { beforeEach, describe, expect, it } from 'vitest';

import { EnvParser } from '#config/env.ts';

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
                        loadSampleData: false,
                        apiDocs: false,
                    });
                });
            });
        });

        describe('GIVEN variables set to empty strings', () => {
            describe('WHEN parsing', () => {
                it('THEN treats them as unset', () => {
                    const source = {
                        PORT: '',
                        DATABASE_PATH: '',
                        BUILD_VERSION: '',
                        LOAD_SAMPLE_DATA: '',
                    };

                    const env = parser.parse(source);

                    expect(env).toEqual({
                        port: 3000,
                        databasePath: 'data/presupollo.db',
                        buildVersion: 'dev',
                        loadSampleData: false,
                        apiDocs: false,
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
                        LOAD_SAMPLE_DATA: 'true',
                        API_DOCS: 'true',
                    };

                    const env = parser.parse(source);

                    expect(env).toEqual({
                        port: 8080,
                        databasePath: '/data/app.db',
                        buildVersion: 'abc1234',
                        loadSampleData: true,
                        apiDocs: true,
                    });
                });
            });
        });

        describe('GIVEN a true or false variable that is neither true nor false', () => {
            describe('WHEN parsing', () => {
                it('THEN throws', () => {
                    const source = { LOAD_SAMPLE_DATA: 'yes' };

                    const act = () => parser.parse(source);

                    expect(act).toThrow('LOAD_SAMPLE_DATA must be true or false');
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
