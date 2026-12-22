import { describe, expect, it } from 'vitest';

import { NotFoundError } from './not-found.error.ts';

describe('NotFoundError', () => {
    describe('constructor', () => {
        describe('GIVEN a resource', () => {
            describe('WHEN building the error', () => {
                it('THEN keeps it as a param AND names it in the log message', () => {
                    const resource = '/api/v1/nope';

                    const error = new NotFoundError(resource);

                    expect(error.params).toEqual({ resource: '/api/v1/nope' });
                    expect(error.message).toBe('NOT_FOUND {"resource":"/api/v1/nope"}');
                });
            });
        });
    });
});
