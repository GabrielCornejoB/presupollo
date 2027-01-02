const DAY_IN_MS = 86_400_000;

/** Today as `YYYY-MM-DD` on the device, which is the day the user is living. */
export function today(now = new Date()): string {
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}

export function addDays(date: string, days: number): string {
    return new Date(Date.parse(date) + days * DAY_IN_MS).toISOString().slice(0, 10);
}

function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function format(date: string, language: string, options: Intl.DateTimeFormatOptions): string {
    const locale = language === 'es' ? 'es-CO' : 'en-US';
    return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(date));
}

/** "Today" or "Yesterday", in the given language, or null for any other day. */
function relativeDay(date: string, currentDay: string, language: string): string | null {
    const days = date === currentDay ? 0 : date === addDays(currentDay, -1) ? -1 : null;
    if (days === null) return null;
    return capitalize(
        new Intl.RelativeTimeFormat(language, { numeric: 'auto' }).format(days, 'day'),
    );
}

/** The heading of a day in a list. */
export function dayHeading(date: string, currentDay: string, language: string): string {
    const year = date.slice(0, 4) === currentDay.slice(0, 4) ? undefined : 'numeric';
    return (
        relativeDay(date, currentDay, language) ??
        capitalize(format(date, language, { weekday: 'long', month: 'long', day: 'numeric', year }))
    );
}

/** A chosen date, always with its year. */
export function fullDate(date: string, currentDay: string, language: string): string {
    const relative = relativeDay(date, currentDay, language);
    if (relative) return `${relative}, ${format(date, language, { dateStyle: 'long' })}`;
    return capitalize(format(date, language, { dateStyle: 'full' }));
}
