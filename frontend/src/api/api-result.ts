import { ApiProblem, ApiUnreachable, type Problem } from './api-errors.ts';

interface ClientResult<T> {
    data?: T;
    error?: unknown;
    response: Response;
}

// Turns an openapi-fetch result into its data, or throws ApiProblem or ApiUnreachable.
export async function unwrap<T>(request: Promise<ClientResult<T>>): Promise<T> {
    let result: ClientResult<T>;
    try {
        result = await request;
    } catch (cause) {
        throw new ApiUnreachable(null, { cause });
    }
    const { data, error, response } = result;
    if (response.ok && data !== undefined) return data;
    if (isProblem(error)) throw new ApiProblem(error);
    throw new ApiUnreachable(response.status);
}

function isProblem(value: unknown): value is Problem {
    return (
        typeof value === 'object' &&
        value !== null &&
        'type' in value &&
        typeof value.type === 'string' &&
        'title' in value &&
        typeof value.title === 'string' &&
        'status' in value &&
        typeof value.status === 'number' &&
        'detail' in value &&
        typeof value.detail === 'string'
    );
}
