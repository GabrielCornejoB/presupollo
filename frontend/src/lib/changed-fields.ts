/** The body of a PATCH, which holds only what changed. Null means there is nothing to send. */
export function changedFields<T extends object>(
    original: Record<keyof NoInfer<T>, unknown>,
    edited: T,
): Partial<T> | null {
    const changes: Partial<T> = {};
    for (const key in edited) {
        if (edited[key] !== original[key]) changes[key] = edited[key];
    }
    return Object.keys(changes).length > 0 ? changes : null;
}
