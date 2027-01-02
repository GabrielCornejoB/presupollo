import { beforeEach, describe, expect, it } from 'vitest';

import { Translator } from '#in/http/i18n/translator.ts';

describe('Translator', () => {
    let translator: Translator;

    beforeEach(() => {
        translator = new Translator();
    });

    describe('translate', () => {
        describe('GIVEN a text with a param', () => {
            describe('WHEN translating it to English', () => {
                it('THEN returns the English text with the value as it is', () => {
                    const params = { resource: 'path', path: '/api/v1/a&b' };

                    const text = translator.translate('en', 'NOT_FOUND.detail', params);

                    expect(text).toBe('Nothing exists at /api/v1/a&b');
                });
            });

            describe('WHEN translating it to Spanish', () => {
                it('THEN returns the Spanish text with the value as it is', () => {
                    const params = { resource: 'path', path: '/api/v1/a&b' };

                    const text = translator.translate('es', 'NOT_FOUND.detail', params);

                    expect(text).toBe('No existe nada en /api/v1/a&b');
                });
            });
        });

        describe('GIVEN a value written by the client that looks like a template', () => {
            describe('WHEN translating a text with it', () => {
                it('THEN leaves the value unresolved', () => {
                    const params = { resource: 'path', path: '/$t(NOT_FOUND.title)/{{path}}' };

                    const text = translator.translate('en', 'NOT_FOUND.detail', params);

                    expect(text).toBe('Nothing exists at /$t(NOT_FOUND.title)/{{path}}');
                });
            });
        });

        describe('GIVEN a text chosen by one of its params', () => {
            describe('WHEN translating it', () => {
                it('THEN returns the text for that value', () => {
                    const params = { reason: 'migrations_pending' };

                    const text = translator.translate('es', 'SERVICE_UNAVAILABLE.detail', params);

                    expect(text).toBe('La base de datos no está actualizada. Inténtalo más tarde.');
                });
            });
        });

        describe('GIVEN a text with a count', () => {
            describe('WHEN translating it for one', () => {
                it('THEN returns the singular', () => {
                    const params = { count: 1 };

                    const text = translator.translate('es', 'VALIDATION_ERROR.detail', params);

                    expect(text).toBe('1 campo no es válido');
                });
            });

            describe('WHEN translating it for several', () => {
                it('THEN returns the plural', () => {
                    const params = { count: 2 };

                    const text = translator.translate('es', 'VALIDATION_ERROR.detail', params);

                    expect(text).toBe('2 campos no son válidos');
                });
            });

            describe('WHEN translating it for zero', () => {
                it('THEN returns the text for none', () => {
                    const params = { count: 0 };

                    const text = translator.translate('es', 'VALIDATION_ERROR.detail', params);

                    expect(text).toBe('La solicitud no cumple el contrato de la API');
                });
            });
        });
    });
});
