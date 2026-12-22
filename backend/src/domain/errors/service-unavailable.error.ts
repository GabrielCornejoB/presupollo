import { AppError } from './app-error.ts';

export type ServiceUnavailableReason =
    'database_unreachable' | 'migrations_pending' | 'app_info_missing';

export class ServiceUnavailableError extends AppError {
    constructor(reason: ServiceUnavailableReason, options?: ErrorOptions) {
        super('SERVICE_UNAVAILABLE', 503, { reason }, options);
    }
}
