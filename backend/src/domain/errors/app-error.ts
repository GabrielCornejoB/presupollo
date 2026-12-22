export type ErrorId = 'INTERNAL_ERROR' | 'NOT_FOUND' | 'SERVICE_UNAVAILABLE';

export type ErrorParams = Readonly<Record<string, string | number>>;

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
