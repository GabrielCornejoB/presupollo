import { DomainError } from './domain-error.ts';

export type ServiceUnavailableReason =
    'database_unreachable' | 'migrations_pending' | 'app_info_missing';

export class ServiceUnavailableError extends DomainError {
    readonly id = 'SERVICE_UNAVAILABLE';
    readonly reason: ServiceUnavailableReason;

    constructor(reason: ServiceUnavailableReason, options?: ErrorOptions) {
        super(`Service unavailable: ${reason}`, options);
        this.reason = reason;
    }
}
