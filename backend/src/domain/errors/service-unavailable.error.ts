import { AppError } from './app-error.ts';

const DETAILS = {
    database_unreachable: 'The database cannot be read. Try again later.',
    migrations_pending: 'The database is not up to date. Try again later.',
    app_info_missing: 'The database is missing its built-in records.',
} as const;

export type ServiceUnavailableReason = keyof typeof DETAILS;

export class ServiceUnavailableError extends AppError {
    readonly id = 'SERVICE_UNAVAILABLE';
    readonly status = 503;
    readonly title = 'The service is not available';
    readonly reason: ServiceUnavailableReason;

    constructor(reason: ServiceUnavailableReason, options?: ErrorOptions) {
        super(DETAILS[reason], options);
        this.reason = reason;
    }
}
