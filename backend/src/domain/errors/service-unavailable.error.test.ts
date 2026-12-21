import { describe, expect, it } from 'vitest';

import { ServiceUnavailableError } from './service-unavailable.error.ts';

describe('ServiceUnavailableError', () => {
    describe('constructor', () => {
        describe('GIVEN a failed check AND its cause', () => {
            describe('WHEN building the error', () => {
                it('THEN explains that check AND keeps the reason and cause', () => {
                    const cause = new Error('SQLITE_CANTOPEN');

                    const error = new ServiceUnavailableError('database_unreachable', { cause });

                    expect(error.message).toBe('The database cannot be read. Try again later.');
                    expect(error.reason).toBe('database_unreachable');
                    expect(error.cause).toBe(cause);
                });
            });
        });
    });
});
