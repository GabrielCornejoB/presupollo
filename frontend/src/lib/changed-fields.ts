// The body of a PATCH holds only what changed (docs/api/conventions.md#writing). Null means there is nothing to send.
export function changedFields<T extends object>(
    original: NoInfer<T>,
    edited: T,
): Partial<T> | null {
    const changes: Partial<T> = {};
    for (const key in edited) {
        if (edited[key] !== original[key]) changes[key] = edited[key];
    }
    return Object.keys(changes).length > 0 ? changes : null;
}
