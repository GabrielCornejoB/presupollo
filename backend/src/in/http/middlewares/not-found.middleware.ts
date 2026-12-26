import type { NextFunction, Request, Response } from 'express';

import { NotFoundError } from '#domain/errors/not-found.error.ts';

export class NotFoundMiddleware {
    handle = (req: Request, _res: Response, next: NextFunction) => {
        next(new NotFoundError({ resource: 'path', path: `${req.baseUrl}${req.path}` }));
    };
}
