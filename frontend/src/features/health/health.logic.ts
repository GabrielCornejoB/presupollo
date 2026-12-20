import { ApiProblem } from '#api/api-errors.ts';

import type { HealthError } from './health.model.ts';

// The UI shows a problem's texts as they come (decisions/010); anything else means the API is down.
export function toHealthError(error: unknown): HealthError {
    if (error instanceof ApiProblem) {
        return { kind: 'problem', title: error.problem.title, detail: error.problem.detail };
    }
    return { kind: 'unreachable' };
}
