import { ApiProblem, ApiUnreachable, type Problem } from './api-errors.ts';

interface ClientResult<T> {
    data?: T;
    error?: Problem;
    response: Response;
}

// Turns an openapi-fetch result into its data, or throws ApiProblem or ApiUnreachable.
export async function unwrap<T>(request: Promise<ClientResult<T>>): Promise<T> {
    const { data, error, response } = await request.catch((cause: unknown) => {
        throw new ApiUnreachable(null, { cause });
    });
    if (response.ok && data !== undefined) return data;
    if (error && response.headers.get('content-type')?.startsWith('application/problem+json')) {
        throw new ApiProblem(error);
    }
    throw new ApiUnreachable(response.status);
}
