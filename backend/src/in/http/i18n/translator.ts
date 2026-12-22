import { createInstance, type ParseKeys } from 'i18next';

import type { ErrorParams } from '#domain/errors/app-error.ts';

import en from './en.json' with { type: 'json' };
import es from './es.json' with { type: 'json' };

declare module 'i18next' {
    interface CustomTypeOptions {
        resources: { translation: typeof en };
    }
}

export const LANGUAGES = ['en', 'es'] as const;

export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'en';

export type TextKey = ParseKeys;

export class Translator {
    private readonly i18n = createInstance();

    constructor() {
        void this.i18n.init({
            resources: {
                en: { translation: en },
                es: { translation: es satisfies typeof en },
            },
            fallbackLng: DEFAULT_LANGUAGE,
            initAsync: false,
            interpolation: { escapeValue: false },
        });
    }

    translate(language: Language, key: TextKey, params: ErrorParams = {}): string {
        return this.i18n.t(key, { ...params, lng: language });
    }
}
