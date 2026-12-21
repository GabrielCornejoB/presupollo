import { AppError } from '#domain/errors/app-error.ts';
import { InternalError } from '#domain/errors/internal.error.ts';
import { NotFoundError } from '#domain/errors/not-found.error.ts';
import { ValidationError, type InvalidItem } from '#domain/errors/validation.error.ts';

import type { components } from '../api/schema.d.ts';

export type Problem = components['schemas']['Problem'];

interface ClientError {
    status: number;
    errors?: InvalidItem[];
}

const ERRORS_URL = 'https://github.com/GabrielCornejoB/presupollo/blob/trunk/docs/api/errors.md';

export class ProblemHttpMapper {
    toProblem(error: unknown, instance: string): Problem {
        const { id, title, status, message, extensions } = this.toAppError(error, instance);
        const type = `${ERRORS_URL}#${id}`;
        return { type, title, status, detail: message, instance, ...extensions };
    }

    private toAppError(error: unknown, instance: string): AppError {
        if (error instanceof AppError) return error;
        if (!this.isClientError(error)) return new InternalError({ cause: error });
        if (error.status === 404 || error.status === 405) return new NotFoundError(instance);
        return new ValidationError(error.errors);
    }

    // Errors raised by Express and express-openapi-validator for a request that doesn't match the contract.
    private isClientError(error: unknown): error is ClientError {
        if (typeof error !== 'object' || error === null) return false;
        const { status } = error as { status?: unknown };
        return typeof status === 'number' && status >= 400 && status < 500;
    }
}
