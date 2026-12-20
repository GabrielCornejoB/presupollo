import { beforeEach, describe, expect, it } from 'vitest';

import { ServiceUnavailableError } from '#domain/errors/service-unavailable.error.ts';

import { ProblemHttpMapper } from './problem.http-mapper.ts';

const ERRORS_URL = 'https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md';

describe('ProblemHttpMapper', () => {
    let mapper: ProblemHttpMapper;

    beforeEach(() => {
        mapper = new ProblemHttpMapper();
    });

    describe('toProblem', () => {
        describe('GIVEN a service unavailable error', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns a SERVICE_UNAVAILABLE problem explaining the failed check', () => {
                    const error = new ServiceUnavailableError('migrations_pending');

                    const problem = mapper.toProblem(error, '/api/v1/health');

                    expect(problem).toEqual({
                        type: `${ERRORS_URL}#SERVICE_UNAVAILABLE`,
                        title: 'The service is not available',
                        status: 503,
                        detail: 'The database is not up to date. Try again later.',
                        instance: '/api/v1/health',
                    });
                });
            });
        });

        describe('GIVEN a validation error with a body field and a query parameter', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns a VALIDATION_ERROR problem with a pointer AND a parameter entry', () => {
                    const error = {
                        status: 400,
                        errors: [
                            { path: '/body/amount/amountMinor', message: 'must be integer' },
                            { path: '/query/pageSize', message: 'must be <= 200' },
                        ],
                    };

                    const problem = mapper.toProblem(error, '/api/v1/transactions');

                    expect(problem).toEqual({
                        type: `${ERRORS_URL}#VALIDATION_ERROR`,
                        title: 'The request is not valid',
                        status: 400,
                        detail: '2 fields are not valid',
                        instance: '/api/v1/transactions',
                        errors: [
                            { pointer: '#/amount/amountMinor', detail: 'must be integer' },
                            { parameter: 'pageSize', detail: 'must be <= 200' },
                        ],
                    });
                });
            });
        });

        describe('GIVEN a client error without field errors, like a malformed JSON body', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns a VALIDATION_ERROR problem without an errors member', () => {
                    const error = Object.assign(new SyntaxError('Unexpected token'), {
                        status: 400,
                    });

                    const problem = mapper.toProblem(error, '/api/v1/health');

                    expect(problem).toEqual({
                        type: `${ERRORS_URL}#VALIDATION_ERROR`,
                        title: 'The request is not valid',
                        status: 400,
                        detail: 'The request does not match the API contract',
                        instance: '/api/v1/health',
                    });
                });
            });
        });

        describe('GIVEN the validator finds no such path or method', () => {
            describe('WHEN mapping a 405', () => {
                it('THEN returns a NOT_FOUND problem', () => {
                    const error = {
                        status: 405,
                        errors: [{ path: '/api/v1/health', message: 'POST method not allowed' }],
                    };

                    const problem = mapper.toProblem(error, '/api/v1/health');

                    expect(problem).toMatchObject({ type: `${ERRORS_URL}#NOT_FOUND`, status: 404 });
                });
            });
        });

        describe('GIVEN an unexpected error', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns an INTERNAL_ERROR problem that hides the error', () => {
                    const error = new Error('SQLITE_CORRUPT: database disk image is malformed');

                    const problem = mapper.toProblem(error, '/api/v1/health');

                    expect(problem).toEqual({
                        type: `${ERRORS_URL}#INTERNAL_ERROR`,
                        title: 'Something went wrong on the server',
                        status: 500,
                        detail: 'The server could not handle the request. Try again later.',
                        instance: '/api/v1/health',
                    });
                });
            });
        });
    });

    describe('notFound', () => {
        describe('GIVEN a path with nothing at it', () => {
            describe('WHEN building its problem', () => {
                it('THEN returns a NOT_FOUND problem naming the path', () => {
                    const problem = mapper.notFound('/api/v1/nope');

                    expect(problem).toEqual({
                        type: `${ERRORS_URL}#NOT_FOUND`,
                        title: 'The resource was not found',
                        status: 404,
                        detail: 'Nothing exists at /api/v1/nope',
                        instance: '/api/v1/nope',
                    });
                });
            });
        });
    });
});
