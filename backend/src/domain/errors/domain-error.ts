// Carries an error ID from docs/api/errors.md and its values; never an HTTP status or user-facing text.
export abstract class DomainError extends Error {
    abstract readonly id: string;
}
