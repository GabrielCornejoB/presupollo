import { ApiProblem, expectNoContent, fieldErrors, unwrap } from '#api/api-result.ts';
import { describe, expect, it } from 'vitest';

const problem = {
    type: 'https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md#SERVICE_UNAVAILABLE',
    title: 'The service is not available',
    status: 503,
    detail: 'The database cannot be read. Try again later.',
    instance: '/api/v1/health',
};

describe('unwrap', () => {
    describe('GIVEN a successful response with data', () => {
        describe('WHEN unwrapping it', () => {
            it('THEN returns the data', async () => {
                const request = Promise.resolve({
                    data: { status: 'up' },
                    response: new Response(null, { status: 200 }),
                });

                const data = await unwrap(request);

                expect(data).toEqual({ status: 'up' });
            });
        });
    });

    describe('GIVEN an error response with Problem Details', () => {
        describe('WHEN unwrapping it', () => {
            it('THEN throws an ApiProblem carrying the problem', async () => {
                const request = Promise.resolve({
                    error: problem,
                    response: new Response(null, {
                        status: 503,
                        headers: { 'content-type': 'application/problem+json; charset=utf-8' },
                    }),
                });

                const act = unwrap(request);

                await expect(act).rejects.toThrow(ApiProblem);
                await expect(act).rejects.toMatchObject({ problem });
            });
        });
    });

    describe('GIVEN an error response without Problem Details, like a proxy error', () => {
        describe('WHEN unwrapping it', () => {
            it('THEN throws an error with the status', async () => {
                const request = Promise.resolve({
                    response: new Response(null, {
                        status: 502,
                        headers: { 'content-type': 'text/plain' },
                    }),
                });

                const act = unwrap(request);

                await expect(act).rejects.toThrow('The API answered 502');
            });
        });
    });

    describe('GIVEN a successful response without a body', () => {
        describe('WHEN unwrapping it', () => {
            it('THEN throws an error with the status', async () => {
                const request = Promise.resolve({
                    response: new Response(null, { status: 200 }),
                });

                const act = unwrap(request);

                await expect(act).rejects.toThrow('The API answered 200');
            });
        });
    });

    describe('GIVEN the request fails without a response', () => {
        describe('WHEN unwrapping it', () => {
            it('THEN throws that failure', async () => {
                const failure = new TypeError('Failed to fetch');
                const request = Promise.reject(failure);

                const act = unwrap(request);

                await expect(act).rejects.toBe(failure);
            });
        });
    });
});

describe('expectNoContent', () => {
    describe('GIVEN a successful response without content', () => {
        describe('WHEN expecting no content', () => {
            it('THEN resolves', async () => {
                const request = Promise.resolve({
                    response: new Response(null, { status: 204 }),
                });

                const act = expectNoContent(request);

                await expect(act).resolves.toBeUndefined();
            });
        });
    });

    describe('GIVEN an error response with Problem Details', () => {
        describe('WHEN expecting no content', () => {
            it('THEN throws an ApiProblem carrying the problem', async () => {
                const request = Promise.resolve({
                    error: problem,
                    response: new Response(null, {
                        status: 503,
                        headers: { 'content-type': 'application/problem+json' },
                    }),
                });

                const act = expectNoContent(request);

                await expect(act).rejects.toMatchObject({ problem });
            });
        });
    });
});

describe('fieldErrors', () => {
    describe('GIVEN a problem with errors in the body and in a parameter', () => {
        describe('WHEN reading its field errors', () => {
            it('THEN returns the first error of each body field', () => {
                const error = new ApiProblem({
                    ...problem,
                    errors: [
                        { pointer: '#/name', detail: 'is required' },
                        { pointer: '#/name', detail: 'must be text' },
                        { pointer: '#/amount/amountMinor', detail: 'must be an integer' },
                        { parameter: 'page', detail: 'is not valid' },
                    ],
                });

                const errors = fieldErrors(error);

                expect(errors).toEqual({
                    name: 'is required',
                    'amount/amountMinor': 'must be an integer',
                });
            });
        });
    });

    describe('GIVEN an error that is not a problem', () => {
        describe('WHEN reading its field errors', () => {
            it('THEN returns none', () => {
                const error = new Error('Failed to fetch');

                const errors = fieldErrors(error);

                expect(errors).toEqual({});
            });
        });
    });
});
