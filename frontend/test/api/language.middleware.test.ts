import { languageMiddleware } from '#api/language.middleware.ts';
import { describe, expect, it, vi } from 'vitest';

vi.mock('#i18n/i18n.ts', () => ({ i18n: { language: 'es' } }));

describe('languageMiddleware', () => {
    describe('onRequest', () => {
        describe('GIVEN the app is in Spanish', () => {
            describe('WHEN a request is sent', () => {
                it('THEN asks for Spanish with Accept-Language', async () => {
                    const request = new Request('http://localhost/api/v1/health');

                    await languageMiddleware.onRequest!({ request } as any);

                    expect(request.headers.get('Accept-Language')).toBe('es');
                });
            });
        });
    });
});
