import { request as expressRequest, type Request, type Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { Problem, ProblemHttpMapper } from '#in/http/mappers/problem.mapper.ts';
import { ErrorHandlerMiddleware } from '#in/http/middlewares/error-handler.middleware.ts';
import type { ProblemResponder } from '#in/http/middlewares/problem-responder.ts';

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
        req = { baseUrl: '/api/v1/health', path: '/', acceptsLanguages: vi.fn() } as any;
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
                        'en',
                    );
                    expect(logger.error).toHaveBeenCalledExactlyOnceWith(error);
                    expect(responder.send).toHaveBeenCalledExactlyOnceWith(res, problem, 'en');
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
                    expect(responder.send).toHaveBeenCalledExactlyOnceWith(res, problem, 'en');
                });
            });
        });

        describe('GIVEN a client that prefers Spanish by weight', () => {
            describe('WHEN handling an error', () => {
                it('THEN maps AND sends the problem in Spanish', () => {
                    const error = new Error('boom');
                    const problem: Problem = { status: 400 } as any;
                    const spanishReq: Request = Object.create(expressRequest, {
                        headers: { value: { 'accept-language': 'fr, en;q=0.5, es-CO;q=0.9' } },
                        baseUrl: { value: '/api/v1' },
                        path: { value: '/health' },
                    });
                    mapper.toProblem.mockReturnValue(problem);

                    middleware.handle(error, spanishReq, res, vi.fn());

                    expect(mapper.toProblem).toHaveBeenCalledExactlyOnceWith(
                        error,
                        '/api/v1/health',
                        'es',
                    );
                    expect(responder.send).toHaveBeenCalledExactlyOnceWith(res, problem, 'es');
                });
            });
        });

        describe('GIVEN a client that accepts no supported language', () => {
            describe('WHEN handling an error', () => {
                it('THEN falls back to English', () => {
                    const problem: Problem = { status: 400 } as any;
                    vi.mocked(req.acceptsLanguages).mockReturnValue(false);
                    mapper.toProblem.mockReturnValue(problem);

                    middleware.handle({ status: 400 }, req, res, vi.fn());

                    expect(responder.send).toHaveBeenCalledExactlyOnceWith(res, problem, 'en');
                });
            });
        });
    });
});
