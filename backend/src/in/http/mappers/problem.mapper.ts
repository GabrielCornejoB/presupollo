import { AppError, type ErrorField, type ErrorId } from '#domain/errors/app-error.ts';
import { InternalError } from '#domain/errors/internal.error.ts';
import { NotFoundError } from '#domain/errors/not-found.error.ts';

import type { components } from '../api/schema.d.ts';
import { ValidationError, type Violation } from '../errors/validation.error.ts';
import type { Language, Translator } from '../i18n/translator.ts';
import type { ValidatorError, ViolationHttpMapper } from './violation.mapper.ts';

export type Problem = components['schemas']['Problem'];

type FieldError = components['schemas']['ProblemFieldError'];

interface ClientError {
    status: number;
    errors?: ValidatorError[];
}

const ERRORS_URL = 'https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md';

export class ProblemHttpMapper {
    private readonly translator: Translator;
    private readonly violationMapper: ViolationHttpMapper;

    constructor(translator: Translator, violationMapper: ViolationHttpMapper) {
        this.translator = translator;
        this.violationMapper = violationMapper;
    }

    toProblem(error: unknown, instance: string, language: Language): Problem {
        const knownError = this.toKnownError(error, instance);
        const { id, status, params } = knownError;
        const problem: Problem = {
            type: `${ERRORS_URL}#${id}`,
            title: this.translator.translate(language, `${id}.title`),
            status,
            detail: this.translator.translate(language, `${id}.detail`, params),
            instance,
        };
        const errors = this.toFieldErrors(knownError, language);
        if (errors.length > 0) problem.errors = errors;
        return problem;
    }

    private toFieldErrors(error: AppError | ValidationError, language: Language): FieldError[] {
        if (error instanceof ValidationError)
            return error.violations.map((violation) => this.fromViolation(violation, language));
        return error.fields.map((field) => this.fromField(error.id, field, language));
    }

    private fromField(id: ErrorId, { name, params }: ErrorField, language: Language): FieldError {
        const detail = this.translator.translate(language, `${id}.detail`, params);
        return { pointer: `#/${name}`, detail };
    }

    private fromViolation({ rule, params, ...place }: Violation, language: Language): FieldError {
        const key = `VALIDATION_ERROR.rules.${rule}` as const;
        return { ...place, detail: this.translator.translate(language, key, params) };
    }

    private toKnownError(error: unknown, instance: string): AppError | ValidationError {
        if (error instanceof AppError || error instanceof ValidationError) return error;
        if (!this.isClientError(error)) return new InternalError({ cause: error });
        if (error.status === 404 || error.status === 405) {
            return new NotFoundError({ resource: 'path', path: instance });
        }
        return new ValidationError(this.violationMapper.toViolations(error.errors));
    }

    /** Errors raised by Express and express-openapi-validator for a request that doesn't match the contract. */
    private isClientError(error: unknown): error is ClientError {
        if (typeof error !== 'object' || error === null) return false;
        const { status } = error as { status?: unknown };
        return typeof status === 'number' && status >= 400 && status < 500;
    }
}
