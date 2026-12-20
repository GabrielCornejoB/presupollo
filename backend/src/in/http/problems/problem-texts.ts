// English only until the backend translates error texts in E1 (decisions/010).
export const PROBLEM_LANGUAGE = 'en';

export const problemTypes = {
    VALIDATION_ERROR: { status: 400, title: 'The request is not valid' },
    NOT_FOUND: { status: 404, title: 'The resource was not found' },
    INTERNAL_ERROR: { status: 500, title: 'Something went wrong on the server' },
    SERVICE_UNAVAILABLE: { status: 503, title: 'The service is not available' },
} as const;

export type ProblemId = keyof typeof problemTypes;

export const problemDetails = {
    validation: (count: number) =>
        count === 1 ? '1 field is not valid' : `${count} fields are not valid`,
    invalidRequest: 'The request does not match the API contract',
    notFound: (path: string) => `Nothing exists at ${path}`,
    internal: 'The server could not handle the request. Try again later.',
    serviceUnavailable: {
        database_unreachable: 'The database cannot be read. Try again later.',
        migrations_pending: 'The database is not up to date. Try again later.',
        app_info_missing: 'The database is missing its built-in records.',
    },
} as const;
