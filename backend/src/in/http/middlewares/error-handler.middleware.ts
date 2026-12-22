import type { NextFunction, Request, Response } from 'express';

import { DEFAULT_LANGUAGE, LANGUAGES, type Language } from '../i18n/translator.ts';
import type { ProblemHttpMapper } from '../mappers/problem.mapper.ts';
import type { ProblemResponder } from './problem-responder.ts';

export class ErrorHandlerMiddleware {
    private readonly mapper: ProblemHttpMapper;
    private readonly responder: ProblemResponder;
    private readonly logger: Pick<Console, 'error'>;

    constructor(
        mapper: ProblemHttpMapper,
        responder: ProblemResponder,
        logger: Pick<Console, 'error'>,
    ) {
        this.mapper = mapper;
        this.responder = responder;
        this.logger = logger;
    }

    handle = (error: unknown, req: Request, res: Response, _next: NextFunction) => {
        const language = this.negotiateLanguage(req);
        const problem = this.mapper.toProblem(error, `${req.baseUrl}${req.path}`, language);
        if (problem.status >= 500) this.logger.error(error);
        this.responder.send(res, problem, language);
    };

    /** I18N-2: English when the client accepts none of the supported languages. */
    private negotiateLanguage(req: Request): Language {
        const accepted = req.acceptsLanguages(...LANGUAGES);
        return LANGUAGES.find((language) => language === accepted) ?? DEFAULT_LANGUAGE;
    }
}
