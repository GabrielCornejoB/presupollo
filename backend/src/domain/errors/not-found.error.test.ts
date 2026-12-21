import { describe, expect, it } from 'vitest';

import { NotFoundError } from './not-found.error.ts';

describe('NotFoundError', () => {
    describe('constructor', () => {
        describe('GIVEN a resource', () => {
            describe('WHEN building the error', () => {
                it('THEN names it in the detail', () => {
                    const resource = '/api/v1/nope';

                    const error = new NotFoundError(resource);

                    expect(error.message).toBe('Nothing exists at /api/v1/nope');
                });
            });
        });
    });
});
