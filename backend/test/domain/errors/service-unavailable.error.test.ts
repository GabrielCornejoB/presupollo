import { describe, expect, it } from 'vitest';

import { ServiceUnavailableError } from '#domain/errors/service-unavailable.error.ts';

describe('ServiceUnavailableError', () => {
    describe('constructor', () => {
        describe('GIVEN a failed check AND its cause', () => {
            describe('WHEN building the error', () => {
                it('THEN keeps the reason AND the cause', () => {
                    const cause = new Error('SQLITE_CANTOPEN');

                    const error = new ServiceUnavailableError('database_unreachable', { cause });

                    expect(error.params).toEqual({ reason: 'database_unreachable' });
                    expect(error.cause).toBe(cause);
                });
            });
        });
    });
});
