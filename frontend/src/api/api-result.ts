import type { components } from './schema.d.ts';

type Problem = components['schemas']['Problem'];

export class ApiProblem extends Error {
    readonly problem: Problem;

    constructor(problem: Problem) {
        super(problem.title);
        this.name = 'ApiProblem';
        this.problem = problem;
    }
}

interface ClientResult<T> {
    data?: T;
    error?: Problem;
    response: Response;
}

function toError({ error, response }: ClientResult<unknown>): Error {
    if (error && response.headers.get('content-type')?.startsWith('application/problem+json')) {
        return new ApiProblem(error);
    }
    return new Error(`The API answered ${response.status}`);
}

export async function unwrap<T>(request: Promise<ClientResult<T>>): Promise<T> {
    const result = await request;
    if (result.response.ok && result.data !== undefined) return result.data;
    throw toError(result);
}

/** For a request answered without a body, such as a `DELETE`. */
export async function expectNoContent(request: Promise<ClientResult<unknown>>): Promise<void> {
    const result = await request;
    if (!result.response.ok) throw toError(result);
}

/** Maps each field of the request body, such as `name` or `amount/amountMinor`, to its error. */
export function fieldErrors(error: unknown): Partial<Record<string, string>> {
    if (!(error instanceof ApiProblem)) return {};
    const byField: Partial<Record<string, string>> = {};
    for (const { pointer, detail } of error.problem.errors ?? []) {
        if (pointer) byField[pointer.replace('#/', '')] ??= detail;
    }
    return byField;
}
