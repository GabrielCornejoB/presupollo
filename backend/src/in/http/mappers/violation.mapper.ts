import type { ErrorParams } from '#domain/errors/app-error.ts';

import type { ValidationRule, Violation } from '../errors/validation.error.ts';

export interface ValidatorError {
    path: string;
    message: string;
    errorCode?: string;
}

interface RulePattern {
    rule: ValidationRule;
    keyword?: string;
    message?: RegExp;
}

/**
 * The validator gives a rule's values only inside its English message. If an upgrade rewords one,
 * it stops matching and the rule becomes `invalid` (decisions/024).
 */
const PATTERNS: RulePattern[] = [
    { rule: 'required', keyword: 'required' },
    { rule: 'unknown', keyword: 'additionalProperties' },
    { rule: 'unknown', keyword: 'unevaluatedProperties' },
    { rule: 'unknown', message: /^Unknown query parameter / },
    { rule: 'empty', message: /^Empty value found for query parameter / },
    { rule: 'blank', keyword: 'pattern', message: /^must match pattern "\\S"$/ },
    {
        rule: 'type',
        keyword: 'type',
        message:
            /^must be (?:null,)?(?<type>string|integer|number|boolean|array|object)(?:,null)?$/,
    },
    {
        rule: 'format',
        keyword: 'format',
        message: /^must match format "(?<format>date|date-time|uuid)"$/,
    },
    { rule: 'enum', keyword: 'enum', message: /allowed values: (?<values>.+)$/ },
    { rule: 'minimum', keyword: 'minimum', message: /^must be >= (?<limit>\S+)$/ },
    { rule: 'maximum', keyword: 'maximum', message: /^must be <= (?<limit>\S+)$/ },
    { rule: 'exclusiveMinimum', keyword: 'exclusiveMinimum', message: /^must be > (?<limit>\S+)$/ },
    { rule: 'exclusiveMaximum', keyword: 'exclusiveMaximum', message: /^must be < (?<limit>\S+)$/ },
    { rule: 'multipleOf', keyword: 'multipleOf', message: /^must be multiple of (?<limit>\S+)$/ },
    { rule: 'minLength', keyword: 'minLength', message: /fewer than (?<count>\d+) / },
    { rule: 'maxLength', keyword: 'maxLength', message: /more than (?<count>\d+) / },
    { rule: 'minItems', keyword: 'minItems', message: /fewer than (?<count>\d+) / },
    { rule: 'maxItems', keyword: 'maxItems', message: /more than (?<count>\d+) / },
    { rule: 'minProperties', keyword: 'minProperties', message: /fewer than (?<count>\d+) / },
    { rule: 'uniqueItems', keyword: 'uniqueItems' },
];

const FIELD_PATH = /^\/(?<location>body|query|params|headers|cookies)(?:\/(?<field>.+))?$/;

export class ViolationHttpMapper {
    /** Skips errors about the whole request, like an unsupported media type: their path is its URL. */
    toViolations(errors: ValidatorError[] = []): Violation[] {
        return errors.flatMap((error) => {
            const place = this.toPlace(error.path);
            return place ? [{ ...place, ...this.toRule(error) }] : [];
        });
    }

    private toPlace(path: string): Pick<Violation, 'pointer' | 'parameter'> | null {
        const { location, field } = FIELD_PATH.exec(path)?.groups ?? {};
        if (!location) return null;
        if (location === 'body') return { pointer: field ? `#/${field}` : '#' };
        // An item of a list parameter has its index after the name, which is all a client sent.
        return { parameter: field?.split('/')[0] ?? location };
    }

    private toRule({ message, errorCode }: ValidatorError): Pick<Violation, 'rule' | 'params'> {
        const keyword = errorCode?.split('.')[0];
        for (const pattern of PATTERNS) {
            if (pattern.keyword !== keyword) continue;
            if (!pattern.message) return { rule: pattern.rule };
            const match = pattern.message.exec(message);
            if (match) return { rule: pattern.rule, ...this.toParams(match.groups) };
        }
        return { rule: 'invalid' };
    }

    private toParams(groups?: Record<string, string>): { params?: ErrorParams } {
        if (!groups) return {};
        const { count, ...texts } = groups;
        return { params: count ? { count: Number(count) } : texts };
    }
}
