export type ErrorId =
    | 'BUILT_IN_RECORD'
    | 'ID_ALREADY_EXISTS'
    | 'INTERNAL_ERROR'
    | 'NAME_ALREADY_EXISTS'
    | 'NOT_FOUND'
    | 'REFERENCE_NOT_FOUND'
    | 'SERVICE_UNAVAILABLE';

export type ErrorParams = Readonly<Record<string, string | number>>;

/** A field of the request that caused the error, with the values its own `detail` needs. */
export interface ErrorField {
    name: string;
    params: ErrorParams;
}

export interface AppErrorOptions extends ErrorOptions {
    fields?: readonly ErrorField[];
}

export abstract class AppError extends Error {
    readonly id: ErrorId;
    readonly status: number;
    readonly params: ErrorParams;
    readonly fields: readonly ErrorField[];

    constructor(
        id: ErrorId,
        status: number,
        params: ErrorParams = {},
        { fields = [], ...options }: AppErrorOptions = {},
    ) {
        super(`${id} ${JSON.stringify(params)}`, options);
        this.id = id;
        this.status = status;
        this.params = params;
        this.fields = fields;
    }
}
