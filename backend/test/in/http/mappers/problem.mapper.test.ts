import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import { NameAlreadyExistsError } from '#domain/errors/already-exists.error.ts';
import { ServiceUnavailableError } from '#domain/errors/service-unavailable.error.ts';
import type { Translator } from '#in/http/i18n/translator.ts';
import { ProblemHttpMapper } from '#in/http/mappers/problem.mapper.ts';
import type { ValidatorError, ViolationHttpMapper } from '#in/http/mappers/violation.mapper.ts';

const ERRORS_URL = 'https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md';

describe('ProblemHttpMapper', () => {
    let translator: Mocked<Translator>;
    let violationMapper: Mocked<ViolationHttpMapper>;
    let mapper: ProblemHttpMapper;

    beforeEach(() => {
        translator = { translate: vi.fn() } as any;
        translator.translate.mockImplementation((language, key) => `${language}:${key}`);
        violationMapper = { toViolations: vi.fn() } as any;
        mapper = new ProblemHttpMapper(translator, violationMapper);
    });

    describe('toProblem', () => {
        describe('GIVEN an app error AND a language', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns its problem with the texts in that language', () => {
                    const error = new ServiceUnavailableError('migrations_pending');

                    const problem = mapper.toProblem(error, '/api/v1/health', 'es');

                    expect(translator.translate).toHaveBeenCalledWith(
                        'es',
                        'SERVICE_UNAVAILABLE.detail',
                        { reason: 'migrations_pending' },
                    );
                    expect(problem).toEqual({
                        type: `${ERRORS_URL}#SERVICE_UNAVAILABLE`,
                        title: 'es:SERVICE_UNAVAILABLE.title',
                        status: 503,
                        detail: 'es:SERVICE_UNAVAILABLE.detail',
                        instance: '/api/v1/health',
                    });
                });
            });
        });

        describe('GIVEN an app error caused by a field', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns its problem with an entry for that field, with its own text', () => {
                    const error = new NameAlreadyExistsError('category');

                    const problem = mapper.toProblem(error, '/api/v1/categories', 'es');

                    expect(translator.translate).toHaveBeenLastCalledWith(
                        'es',
                        'NAME_ALREADY_EXISTS.detail',
                        { resource: 'category' },
                    );
                    expect(problem).toMatchObject({
                        type: `${ERRORS_URL}#NAME_ALREADY_EXISTS`,
                        status: 409,
                        errors: [{ pointer: '#/name', detail: 'es:NAME_ALREADY_EXISTS.detail' }],
                    });
                });
            });
        });

        describe('GIVEN a request validator error with invalid fields', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns a VALIDATION_ERROR problem with a translated entry per field', () => {
                    const errors: ValidatorError[] = [{ path: '/body/name', message: 'x' }];
                    violationMapper.toViolations.mockReturnValue([
                        { pointer: '#/name', rule: 'required' },
                        { parameter: 'pageSize', rule: 'maximum', params: { limit: '200' } },
                    ]);

                    const problem = mapper.toProblem({ status: 400, errors }, '/api/v1/x', 'es');

                    expect(violationMapper.toViolations).toHaveBeenCalledExactlyOnceWith(errors);
                    expect(translator.translate).toHaveBeenCalledWith(
                        'es',
                        'VALIDATION_ERROR.detail',
                        { count: 2 },
                    );
                    expect(translator.translate).toHaveBeenCalledWith(
                        'es',
                        'VALIDATION_ERROR.rules.maximum',
                        { limit: '200' },
                    );
                    expect(problem).toEqual({
                        type: `${ERRORS_URL}#VALIDATION_ERROR`,
                        title: 'es:VALIDATION_ERROR.title',
                        status: 400,
                        detail: 'es:VALIDATION_ERROR.detail',
                        instance: '/api/v1/x',
                        errors: [
                            { pointer: '#/name', detail: 'es:VALIDATION_ERROR.rules.required' },
                            { parameter: 'pageSize', detail: 'es:VALIDATION_ERROR.rules.maximum' },
                        ],
                    });
                });
            });
        });

        describe('GIVEN a client error without invalid fields, like a malformed JSON body', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns a VALIDATION_ERROR problem without an errors member', () => {
                    const error = Object.assign(new SyntaxError('Unexpected token'), {
                        status: 400,
                    });
                    violationMapper.toViolations.mockReturnValue([]);

                    const problem = mapper.toProblem(error, '/api/v1/health', 'en');

                    expect(problem).toEqual({
                        type: `${ERRORS_URL}#VALIDATION_ERROR`,
                        title: 'en:VALIDATION_ERROR.title',
                        status: 400,
                        detail: 'en:VALIDATION_ERROR.detail',
                        instance: '/api/v1/health',
                    });
                });
            });
        });

        describe('GIVEN the validator finds no such path or method', () => {
            describe('WHEN mapping a 405', () => {
                it('THEN returns a NOT_FOUND problem', () => {
                    const error = {
                        status: 405,
                        errors: [{ path: '/api/v1/health', message: 'POST method not allowed' }],
                    };

                    const problem = mapper.toProblem(error, '/api/v1/health', 'en');

                    expect(problem).toMatchObject({ type: `${ERRORS_URL}#NOT_FOUND`, status: 404 });
                });
            });
        });

        describe('GIVEN an unexpected error', () => {
            describe('WHEN mapping it', () => {
                it('THEN returns an INTERNAL_ERROR problem that hides the error', () => {
                    const error = new Error('SQLITE_CORRUPT: database disk image is malformed');

                    const problem = mapper.toProblem(error, '/api/v1/health', 'en');

                    expect(problem).toEqual({
                        type: `${ERRORS_URL}#INTERNAL_ERROR`,
                        title: 'en:INTERNAL_ERROR.title',
                        status: 500,
                        detail: 'en:INTERNAL_ERROR.detail',
                        instance: '/api/v1/health',
                    });
                });
            });
        });
    });
});
