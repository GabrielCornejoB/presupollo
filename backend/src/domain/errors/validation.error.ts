import { AppError } from './app-error.ts';

export interface InvalidItem {
    path: string;
    message: string;
}

export interface FieldError {
    detail: string;
    pointer?: string;
    parameter?: string;
}

export class ValidationError extends AppError {
    readonly id = 'VALIDATION_ERROR';
    readonly status = 400;
    readonly title = 'The request is not valid';
    override readonly extensions: { errors?: FieldError[] };

    constructor(items: InvalidItem[] = []) {
        super(ValidationError.describe(items.length));
        this.extensions =
            items.length > 0
                ? { errors: items.map((item) => ValidationError.toFieldError(item)) }
                : {};
    }

    private static describe(count: number): string {
        if (count === 0) return 'The request does not match the API contract';
        return count === 1 ? '1 field is not valid' : `${count} fields are not valid`;
    }

    private static toFieldError({ path, message }: InvalidItem): FieldError {
        const [, location = '', ...rest] = path.split('/');
        if (location === 'body') return { pointer: `#/${rest.join('/')}`, detail: message };
        return { parameter: rest.join('/') || location, detail: message };
    }
}
