import type { Request, Response } from 'express';

import type { ProblemHttpMapper } from '../mappers/problem.http-mapper.ts';
import type { ProblemResponder } from './problem-responder.ts';

export class NotFoundMiddleware {
    private readonly mapper: ProblemHttpMapper;
    private readonly responder: ProblemResponder;

    constructor(mapper: ProblemHttpMapper, responder: ProblemResponder) {
        this.mapper = mapper;
        this.responder = responder;
    }

    handle = (req: Request, res: Response) => {
        this.responder.send(res, this.mapper.notFound(`${req.baseUrl}${req.path}`));
    };
}
