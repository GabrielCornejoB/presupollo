import type { Response } from 'express';

import type { Problem } from '../mappers/problem.http-mapper.ts';
import { PROBLEM_LANGUAGE } from '../problems/problem-texts.ts';

export class ProblemResponder {
    send(res: Response, problem: Problem): void {
        res.status(problem.status)
            .type('application/problem+json')
            .set({ 'Content-Language': PROBLEM_LANGUAGE, Vary: 'Accept-Language' })
            .json(problem);
    }
}
