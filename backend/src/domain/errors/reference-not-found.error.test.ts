import { describe, expect, it } from 'vitest';

import { ReferenceNotFoundError } from './reference-not-found.error.ts';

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
