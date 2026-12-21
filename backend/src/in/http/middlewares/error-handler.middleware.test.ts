import type { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { Problem, ProblemHttpMapper } from '../mappers/problem.http-mapper.ts';
import { ErrorHandlerMiddleware } from './error-handler.middleware.ts';
import type { ProblemResponder } from './problem-responder.ts';

describe('ErrorHandlerMiddleware', () => {
    let mapper: Mocked<ProblemHttpMapper>;
    let responder: Mocked<ProblemResponder>;
    let logger: Mocked<Pick<Console, 'error'>>;
    let req: Request;
    let res: Response;
    let middleware: ErrorHandlerMiddleware;

    beforeEach(() => {
        mapper = { toProblem: vi.fn() } as any;
        responder = { send: vi.fn() };
        logger = { error: vi.fn() };
        req = { baseUrl: '/api/v1/health', path: '/' } as any;
        res = {} as any;
        middleware = new ErrorHandlerMiddleware(mapper, responder, logger);
    });

    describe('handle', () => {
        describe('GIVEN an error that maps to a server problem', () => {
            describe('WHEN handling it', () => {
                it('THEN maps it with the request path AND logs it AND sends the problem', () => {
                    const error = new Error('boom');
                    const problem: Problem = { status: 500 } as any;
                    mapper.toProblem.mockReturnValue(problem);

                    middleware.handle(error, req, res, vi.fn());

                    expect(mapper.toProblem).toHaveBeenCalledExactlyOnceWith(
                        error,
                        '/api/v1/health/',
                    );
                    expect(logger.error).toHaveBeenCalledExactlyOnceWith(error);
                    expect(responder.send).toHaveBeenCalledExactlyOnceWith(res, problem);
                });
            });
        });

        describe('GIVEN an error that maps to a client problem', () => {
            describe('WHEN handling it', () => {
                it('THEN sends the problem without logging', () => {
                    const problem: Problem = { status: 400 } as any;
                    mapper.toProblem.mockReturnValue(problem);

                    middleware.handle({ status: 400 }, req, res, vi.fn());

                    expect(logger.error).not.toHaveBeenCalled();
                    expect(responder.send).toHaveBeenCalledExactlyOnceWith(res, problem);
                });
            });
        });
    });
});
