import { describe, expect, it } from 'vitest';

import { NotFoundError, ReferenceNotFoundError } from './not-found.error.ts';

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

describe('ReferenceNotFoundError', () => {
    describe('constructor', () => {
        describe('GIVEN a missing record AND the field that names it', () => {
            describe('WHEN building the error', () => {
                it('THEN keeps the record in its params AND lists the field with them', () => {
                    const resource = 'category_group';

                    const error = new ReferenceNotFoundError(resource, 'groupId');

                    expect(error.params).toEqual({ resource: 'category_group' });
                    expect(error.fields).toEqual([
                        { name: 'groupId', params: { resource: 'category_group' } },
                    ]);
                });
            });
        });
    });
});
