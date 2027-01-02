/** Keeps the order of the list, which the API already sorts by date. */
export function groupByDay<T extends { date: string }>(items: T[]) {
    const days: { date: string; items: T[] }[] = [];
    for (const item of items) {
        const last = days.at(-1);
        if (last?.date === item.date) last.items.push(item);
        else days.push({ date: item.date, items: [item] });
    }
    return days;
}
