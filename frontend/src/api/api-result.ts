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

export async function unwrap<T>(request: Promise<ClientResult<T>>): Promise<T> {
    const { data, error, response } = await request;
    if (response.ok && data !== undefined) return data;
    if (error && response.headers.get('content-type')?.startsWith('application/problem+json')) {
        throw new ApiProblem(error);
    }
    throw new Error(`The API answered ${response.status}`);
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
