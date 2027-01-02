import { describe, expect, it } from 'vitest';

import { ValidationError, type Violation } from '#in/http/errors/validation.error.ts';

describe('ValidationError', () => {
    describe('constructor', () => {
        describe('GIVEN some violations', () => {
            describe('WHEN building the error', () => {
                it('THEN keeps AND counts them', () => {
                    const violations: Violation[] = [
                        { pointer: '#/name', rule: 'required' },
                        { parameter: 'pageSize', rule: 'maximum', params: { limit: '200' } },
                    ];

                    const error = new ValidationError(violations);

                    expect(error.violations).toEqual(violations);
                    expect(error.params).toEqual({ count: 2 });
                });
            });
        });

        describe('GIVEN no violations, like a malformed JSON body', () => {
            describe('WHEN building the error', () => {
                it('THEN counts zero', () => {
                    const violations = undefined;

                    const error = new ValidationError(violations);

                    expect(error.violations).toEqual([]);
                    expect(error.params).toEqual({ count: 0 });
                });
            });
        });
    });
});
