import type { NextFunction, Request, Response } from 'express';

import type { ProblemHttpMapper } from '../mappers/problem.http-mapper.ts';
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
        const problem = this.mapper.toProblem(error, `${req.baseUrl}${req.path}`);
        if (problem.status >= 500) this.logger.error(error);
        this.responder.send(res, problem);
    };
}
