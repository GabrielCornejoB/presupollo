import type { ErrorParams } from '#domain/errors/app-error.ts';

export type ValidationRule =
    | 'required'
    | 'unknown'
    | 'empty'
    | 'blank'
    | 'type'
    | 'format'
    | 'enum'
    | 'minimum'
    | 'maximum'
    | 'exclusiveMinimum'
    | 'exclusiveMaximum'
    | 'multipleOf'
    | 'minLength'
    | 'maxLength'
    | 'minItems'
    | 'maxItems'
    | 'minProperties'
    | 'uniqueItems'
    | 'invalid';

export interface Violation {
    pointer?: string;
    parameter?: string;
    rule: ValidationRule;
    params?: ErrorParams;
}

export class ValidationError extends Error {
    readonly id = 'VALIDATION_ERROR';
    readonly status = 400;
    readonly params: ErrorParams;
    readonly violations: readonly Violation[];

    constructor(violations: readonly Violation[] = []) {
        super('VALIDATION_ERROR');
        this.params = { count: violations.length };
        this.violations = violations;
    }
}
