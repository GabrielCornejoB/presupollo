import { describe, expect, it } from 'vitest';

import { NotFoundError, ReferenceNotFoundError } from '#domain/errors/not-found.error.ts';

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
        describe('GIVEN two missing records AND the fields that name them', () => {
            describe('WHEN building the error', () => {
                it('THEN takes its params from the first AND lists both fields', () => {
                    const category = { resource: 'category', field: 'categoryId' } as const;
                    const account = {
                        resource: 'payment_method',
                        field: 'paymentMethodId',
                    } as const;

                    const error = new ReferenceNotFoundError(category, account);

                    expect(error.params).toEqual({ resource: 'category' });
                    expect(error.fields).toEqual([
                        { name: 'categoryId', params: { resource: 'category' } },
                        { name: 'paymentMethodId', params: { resource: 'payment_method' } },
                    ]);
                });
            });
        });
    });
});
