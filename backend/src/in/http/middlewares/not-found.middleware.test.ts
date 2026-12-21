import type { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { Problem, ProblemHttpMapper } from '../mappers/problem.http-mapper.ts';
import { NotFoundMiddleware } from './not-found.middleware.ts';
import type { ProblemResponder } from './problem-responder.ts';

describe('NotFoundMiddleware', () => {
    let mapper: Mocked<ProblemHttpMapper>;
    let responder: Mocked<ProblemResponder>;
    let middleware: NotFoundMiddleware;

    beforeEach(() => {
        mapper = { notFound: vi.fn() } as any;
        responder = { send: vi.fn() };
        middleware = new NotFoundMiddleware(mapper, responder);
    });

    describe('handle', () => {
        describe('GIVEN a request no router handled', () => {
            describe('WHEN handling it', () => {
                it('THEN sends a not found problem for its path', () => {
                    const req: Request = { baseUrl: '', path: '/nope' } as any;
                    const res: Response = {} as any;
                    const problem: Problem = { status: 404 } as any;
                    mapper.notFound.mockReturnValue(problem);

                    middleware.handle(req, res);

                    expect(mapper.notFound).toHaveBeenCalledExactlyOnceWith('/nope');
                    expect(responder.send).toHaveBeenCalledExactlyOnceWith(res, problem);
                });
            });
        });
    });
});
