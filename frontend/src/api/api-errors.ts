import type { components } from './schema.d.ts';

export type Problem = components['schemas']['Problem'];

export class ApiProblem extends Error {
    readonly problem: Problem;

    constructor(problem: Problem) {
        super(problem.title);
        this.name = 'ApiProblem';
        this.problem = problem;
    }
}

// The API could not be reached or answered without Problem Details (e.g. a proxy error).
export class ApiUnreachable extends Error {
    readonly status: number | null;

    constructor(status: number | null, options?: ErrorOptions) {
        super(
            status === null ? 'The API could not be reached' : `The API answered ${status}`,
            options,
        );
        this.name = 'ApiUnreachable';
        this.status = status;
    }
}
