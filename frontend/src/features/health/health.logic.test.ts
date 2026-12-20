import { ApiProblem, ApiUnreachable } from '#api/api-errors.ts';
import { describe, expect, it } from 'vitest';

import { toHealthError } from './health.logic.ts';

describe('toHealthError', () => {
    describe('GIVEN the API answered with a problem', () => {
        describe('WHEN describing the error', () => {
            it("THEN keeps the problem's title and detail", () => {
                const error = new ApiProblem({
                    type: 'https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md#SERVICE_UNAVAILABLE',
                    title: 'The service is not available',
                    status: 503,
                    detail: 'The database is not up to date. Try again later.',
                    instance: '/api/v1/health',
                });

                const result = toHealthError(error);

                expect(result).toEqual({
                    kind: 'problem',
                    title: 'The service is not available',
                    detail: 'The database is not up to date. Try again later.',
                });
            });
        });
    });

    describe('GIVEN the API could not be reached', () => {
        describe('WHEN describing the error', () => {
            it('THEN reports it as unreachable', () => {
                const error = new ApiUnreachable(null);

                const result = toHealthError(error);

                expect(result).toEqual({ kind: 'unreachable' });
            });
        });
    });
});
