import { describe, expect, it } from 'vitest';

import { NotFoundError } from './not-found.error.ts';

describe('NotFoundError', () => {
    describe('constructor', () => {
        describe('GIVEN a path where nothing exists', () => {
            describe('WHEN building the error', () => {
                it('THEN keeps it in the params AND names it in the log message', () => {
                    const path = '/api/v1/nope';

                    const error = new NotFoundError({ resource: 'path', path });

                    expect(error.params).toEqual({ resource: 'path', path: '/api/v1/nope' });
                    expect(error.message).toBe(
                        'NOT_FOUND {"resource":"path","path":"/api/v1/nope"}',
                    );
                });
            });
        });
    });
});
