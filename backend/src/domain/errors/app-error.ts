export type ErrorId = 'INTERNAL_ERROR' | 'NOT_FOUND' | 'SERVICE_UNAVAILABLE' | 'VALIDATION_ERROR';

export type ErrorParams = Readonly<Record<string, string | number>>;

// Each subclass is one entry of docs/api/errors.md. Its texts for the user live in in/http/i18n;
// `message` is only for the logs.
export abstract class AppError extends Error {
    readonly id: ErrorId;
    readonly status: number;
    readonly params: ErrorParams;

    constructor(id: ErrorId, status: number, params: ErrorParams = {}, options?: ErrorOptions) {
        super(`${id} ${JSON.stringify(params)}`, options);
        this.id = id;
        this.status = status;
        this.params = params;
    }
}
