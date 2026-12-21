import { describe, expect, it } from 'vitest';

import { ValidationError } from './validation.error.ts';

describe('ValidationError', () => {
    describe('constructor', () => {
        describe('GIVEN a body field and a query parameter', () => {
            describe('WHEN building the error', () => {
                it('THEN counts them AND lists a pointer AND a parameter entry', () => {
                    const items = [
                        { path: '/body/amount/amountMinor', message: 'must be integer' },
                        { path: '/query/pageSize', message: 'must be <= 200' },
                    ];

                    const error = new ValidationError(items);

                    expect(error.message).toBe('2 fields are not valid');
                    expect(error.extensions).toEqual({
                        errors: [
                            { pointer: '#/amount/amountMinor', detail: 'must be integer' },
                            { parameter: 'pageSize', detail: 'must be <= 200' },
                        ],
                    });
                });
            });
        });

        describe('GIVEN one invalid field', () => {
            describe('WHEN building the error', () => {
                it('THEN describes it in singular', () => {
                    const items = [{ path: '/body/name', message: 'is required' }];

                    const error = new ValidationError(items);

                    expect(error.message).toBe('1 field is not valid');
                });
            });
        });

        describe('GIVEN no invalid fields, like a malformed JSON body', () => {
            describe('WHEN building the error', () => {
                it('THEN blames the request AND adds no extension members', () => {
                    const items = undefined;

                    const error = new ValidationError(items);

                    expect(error.message).toBe('The request does not match the API contract');
                    expect(error.extensions).toEqual({});
                });
            });
        });
    });
});
