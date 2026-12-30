import { resolveLanguage } from '#i18n/i18n.ts';
import { describe, expect, it } from 'vitest';

describe('resolveLanguage', () => {
    describe('GIVEN a stored supported language', () => {
        describe('WHEN resolving it', () => {
            it('THEN returns that language', () => {
                const stored = 'es';

                const language = resolveLanguage(stored);

                expect(language).toBe('es');
            });
        });
    });

    describe('GIVEN no stored language', () => {
        describe('WHEN resolving it', () => {
            it('THEN returns English', () => {
                const stored = null;

                const language = resolveLanguage(stored);

                expect(language).toBe('en');
            });
        });
    });

    describe('GIVEN a stored language that is not supported', () => {
        describe('WHEN resolving it', () => {
            it('THEN returns English', () => {
                const stored = 'fr';

                const language = resolveLanguage(stored);

                expect(language).toBe('en');
            });
        });
    });
});
