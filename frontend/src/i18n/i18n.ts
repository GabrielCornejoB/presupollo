import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import es from './es.json';

declare module 'i18next' {
    interface CustomTypeOptions {
        resources: { translation: typeof en };
    }
}

export const languages = ['en', 'es'] as const;

export type Language = (typeof languages)[number];

const defaultLanguage: Language = 'en';

const storageKey = 'language';

export const i18n = createInstance();

// I18N-2: the browser's language is deliberately ignored
export function resolveLanguage(stored: string | null): Language {
    return languages.find((language) => language === stored) ?? defaultLanguage;
}

export function initI18n(): void {
    i18n.on('languageChanged', (language) => {
        document.documentElement.lang = language;
    });

    void i18n.use(initReactI18next).init({
        resources: {
            en: { translation: en },
            es: { translation: es satisfies typeof en },
        },
        lng: resolveLanguage(localStorage.getItem(storageKey)),
        fallbackLng: defaultLanguage,
        initAsync: false,
        interpolation: { escapeValue: false },
    });
}

// I18N-3: only an explicit choice is stored
export async function chooseLanguage(language: Language): Promise<void> {
    localStorage.setItem(storageKey, language);
    await i18n.changeLanguage(language);
}
