import { beforeEach, describe, expect, it } from 'vitest';

import { ViolationHttpMapper } from '#in/http/mappers/violation.mapper.ts';

describe('ViolationHttpMapper', () => {
    let mapper: ViolationHttpMapper;

    beforeEach(() => {
        mapper = new ViolationHttpMapper();
    });

    describe('toViolations', () => {
        describe('GIVEN a body field AND a query parameter that break a rule with a value', () => {
            describe('WHEN mapping them', () => {
                it('THEN returns a pointer AND a parameter, each with its rule and value', () => {
                    const errors = [
                        {
                            path: '/body/tags/0/name',
                            message: 'must NOT have fewer than 3 characters',
                            errorCode: 'minLength.openapi.validation',
                        },
                        {
                            path: '/query/pageSize',
                            message: 'must be <= 200',
                            errorCode: 'maximum.openapi.validation',
                        },
                    ];

                    const violations = mapper.toViolations(errors);

                    expect(violations).toEqual([
                        { pointer: '#/tags/0/name', rule: 'minLength', params: { count: 3 } },
                        { parameter: 'pageSize', rule: 'maximum', params: { limit: '200' } },
                    ]);
                });
            });
        });

        describe('GIVEN an item of a list parameter that breaks a rule', () => {
            describe('WHEN mapping it', () => {
                it('THEN names the parameter without the index of the item', () => {
                    const errors = [
                        {
                            path: '/query/groupId/0',
                            message: 'must match format "uuid"',
                            errorCode: 'format.openapi.validation',
                        },
                    ];

                    const violations = mapper.toViolations(errors);

                    expect(violations).toEqual([
                        { parameter: 'groupId', rule: 'format', params: { format: 'uuid' } },
                    ]);
                });
            });
        });

        describe('GIVEN a rule without values', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns the rule without params', () => {
                    const errors = [
                        {
                            path: '/body/name',
                            message: "must have required property 'name'",
                            errorCode: 'required.openapi.validation',
                        },
                    ];

                    const violations = mapper.toViolations(errors);

                    expect(violations).toEqual([{ pointer: '#/name', rule: 'required' }]);
                });
            });
        });

        describe('GIVEN a blank text AND a text with another wrong pattern', () => {
            describe('WHEN mapping them', () => {
                it('THEN calls blank only the first one', () => {
                    const errorCode = 'pattern.openapi.validation';
                    const errors = [
                        {
                            path: '/body/name',
                            message: String.raw`must match pattern "\S"`,
                            errorCode,
                        },
                        {
                            path: '/body/id',
                            message: 'must match pattern "^[0-9a-f]+$"',
                            errorCode,
                        },
                    ];

                    const violations = mapper.toViolations(errors);

                    expect(violations).toEqual([
                        { pointer: '#/name', rule: 'blank' },
                        { pointer: '#/id', rule: 'invalid' },
                    ]);
                });
            });
        });

        describe('GIVEN an unknown query parameter, which has no error code', () => {
            describe('WHEN mapping it', () => {
                it('THEN recognizes it by its message', () => {
                    const errors = [
                        { path: '/query/foo', message: "Unknown query parameter 'foo'" },
                    ];

                    const violations = mapper.toViolations(errors);

                    expect(violations).toEqual([{ parameter: 'foo', rule: 'unknown' }]);
                });
            });
        });

        describe('GIVEN a nullable type', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns the type without null', () => {
                    const errors = [
                        {
                            path: '/body/note',
                            message: 'must be string,null',
                            errorCode: 'type.openapi.validation',
                        },
                    ];

                    const violations = mapper.toViolations(errors);

                    expect(violations).toEqual([
                        { pointer: '#/note', rule: 'type', params: { type: 'string' } },
                    ]);
                });
            });
        });

        describe('GIVEN a known rule with a message it cannot read', () => {
            describe('WHEN mapping it', () => {
                it('THEN falls back to the invalid rule', () => {
                    const errors = [
                        {
                            path: '/query/pageSize',
                            message: 'should be 200 or less',
                            errorCode: 'maximum.openapi.validation',
                        },
                    ];

                    const violations = mapper.toViolations(errors);

                    expect(violations).toEqual([{ parameter: 'pageSize', rule: 'invalid' }]);
                });
            });
        });

        describe('GIVEN a missing body', () => {
            describe('WHEN mapping it', () => {
                it('THEN points at the whole body', () => {
                    const errors = [
                        {
                            path: '/body',
                            message: "must have required property 'body'",
                            errorCode: 'required.openapi.validation',
                        },
                    ];

                    const violations = mapper.toViolations(errors);

                    expect(violations).toEqual([{ pointer: '#', rule: 'required' }]);
                });
            });
        });

        describe('GIVEN an error about the whole request, like an unsupported media type', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns no violations', () => {
                    const errors = [
                        {
                            path: '/api/v1/transactions',
                            message: 'unsupported media type text/plain',
                        },
                    ];

                    const violations = mapper.toViolations(errors);

                    expect(violations).toEqual([]);
                });
            });
        });
    });
});
