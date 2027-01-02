/** The locale that amounts and dates are formatted with in each app language. */
export function localeOf(language: string): string {
    return language === 'es' ? 'es-CO' : 'en-US';
}
