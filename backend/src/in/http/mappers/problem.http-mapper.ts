import { DomainError } from '#domain/errors/domain-error.ts';
import { ServiceUnavailableError } from '#domain/errors/service-unavailable.error.ts';

import type { components } from '../api/schema.d.ts';
import { problemDetails, problemTypes, type ProblemId } from '../problems/problem-texts.ts';

export type Problem = components['schemas']['Problem'];
type ProblemFieldError = components['schemas']['ProblemFieldError'];

interface ClientError {
    status: number;
    errors?: { path: string; message: string }[];
}

const ERRORS_URL = 'https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md';

export class ProblemHttpMapper {
    toProblem(error: unknown, instance: string): Problem {
        if (error instanceof ServiceUnavailableError) {
            return this.build(
                'SERVICE_UNAVAILABLE',
                problemDetails.serviceUnavailable[error.reason],
                instance,
            );
        }
        if (this.isClientError(error)) {
            if (error.status === 404 || error.status === 405) return this.notFound(instance);
            return this.validation(error, instance);
        }
        return this.build('INTERNAL_ERROR', problemDetails.internal, instance);
    }

    notFound(instance: string): Problem {
        return this.build('NOT_FOUND', problemDetails.notFound(instance), instance);
    }

    private validation(error: ClientError, instance: string): Problem {
        const errors = (error.errors ?? []).map((item) => this.toFieldError(item));
        if (errors.length === 0) {
            return this.build('VALIDATION_ERROR', problemDetails.invalidRequest, instance);
        }
        return {
            ...this.build('VALIDATION_ERROR', problemDetails.validation(errors.length), instance),
            errors,
        };
    }

    private toFieldError({ path, message }: { path: string; message: string }): ProblemFieldError {
        const [, location = '', ...rest] = path.split('/');
        if (location === 'body') return { pointer: `#/${rest.join('/')}`, detail: message };
        return { parameter: rest.join('/') || location, detail: message };
    }

    // Errors raised by Express and express-openapi-validator for a request that doesn't match the contract.
    private isClientError(error: unknown): error is ClientError {
        if (error instanceof DomainError || typeof error !== 'object' || error === null)
            return false;
        const { status } = error as { status?: unknown };
        return typeof status === 'number' && status >= 400 && status < 500;
    }

    private build(id: ProblemId, detail: string, instance: string): Problem {
        const { status, title } = problemTypes[id];
        return { type: `${ERRORS_URL}#${id}`, title, status, detail, instance };
    }
}
