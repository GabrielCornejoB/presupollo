// Each subclass is one entry of docs/api/errors.md; `message` is the problem's `detail`.
export abstract class AppError extends Error {
    abstract readonly id: string;
    abstract readonly status: number;
    abstract readonly title: string;
    readonly extensions: Record<string, unknown> = {};
}
