import type { Response } from 'express';

import type { Language } from '../i18n/translator.ts';
import type { Problem } from '../mappers/problem.mapper.ts';

export class ProblemResponder {
    send(res: Response, problem: Problem, language: Language): void {
        res.status(problem.status)
            .type('application/problem+json')
            .set({ 'Content-Language': language, Vary: 'Accept-Language' })
            .json(problem);
    }
}
