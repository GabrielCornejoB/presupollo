import type { Response } from 'express';

import type { Problem } from '../mappers/problem.mapper.ts';

// English only until the backend translates error texts in E1 (decisions/010).
const PROBLEM_LANGUAGE = 'en';

export class ProblemResponder {
    send(res: Response, problem: Problem): void {
        res.status(problem.status)
            .type('application/problem+json')
            .set({ 'Content-Language': PROBLEM_LANGUAGE, Vary: 'Accept-Language' })
            .json(problem);
    }
}
