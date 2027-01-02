/** As many whole pesos as `amountMinor` can hold without losing precision. */
const MAX_DIGITS = 13;

function localeOf(language: string): string {
    return language === 'es' ? 'es-CO' : 'en-US';
}

/** Keeps the digits of what was typed, which are whole pesos. */
export function toDigits(text: string): string {
    return text
        .replaceAll(/\D/g, '')
        .replace(/^0+(?=\d)/, '')
        .slice(0, MAX_DIGITS);
}

export function groupDigits(digits: string, language: string): string {
    if (!digits) return '';
    return new Intl.NumberFormat(localeOf(language), { useGrouping: 'always' }).format(
        Number(digits),
    );
}

/** COP is shown without decimals (docs/decisions/022-currency-decimals.md). */
export function formatAmount(amountMinor: number, language: string): string {
    return `$${groupDigits(String(amountMinor / 100), language)}`;
}

/** Where the caret goes in a grouped amount to stay after the same number of digits. */
export function caretAfter(grouped: string, digitCount: number): number {
    let position = 0;
    let seen = 0;
    while (position < grouped.length && seen < digitCount) {
        if (/\d/.test(grouped.charAt(position))) seen += 1;
        position += 1;
    }
    return position;
}
