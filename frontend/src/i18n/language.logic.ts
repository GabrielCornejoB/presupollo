export const languages = ['en', 'es'] as const;

export type Language = (typeof languages)[number];

export const defaultLanguage: Language = 'en';

// I18N-2: the browser's language is deliberately ignored
export function resolveLanguage(stored: string | null): Language {
    return languages.find((language) => language === stored) ?? defaultLanguage;
}
