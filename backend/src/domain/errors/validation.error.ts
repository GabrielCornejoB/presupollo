import { AppError, type ErrorParams } from './app-error.ts';

export type ValidationRule =
    | 'required'
    | 'unknown'
    | 'empty'
    | 'type'
    | 'format'
    | 'enum'
    | 'minimum'
    | 'maximum'
    | 'exclusiveMinimum'
    | 'exclusiveMaximum'
    | 'minLength'
    | 'maxLength'
    | 'minItems'
    | 'maxItems'
    | 'uniqueItems'
    | 'invalid';

export interface Violation {
    pointer?: string;
    parameter?: string;
    rule: ValidationRule;
    params?: ErrorParams;
}

export class ValidationError extends AppError {
    readonly violations: readonly Violation[];

    constructor(violations: readonly Violation[] = []) {
        super('VALIDATION_ERROR', 400, { count: violations.length });
        this.violations = violations;
    }
}
