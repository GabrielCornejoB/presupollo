import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ErrorHandlerMiddleware } from './error-handler.middleware.ts';

describe('ErrorHandlerMiddleware', () => {
    let mapper: any;
    let responder: any;
    let logger: any;
    let req: any;
    let res: any;
    let middleware: ErrorHandlerMiddleware;

    beforeEach(() => {
        mapper = { toProblem: vi.fn() };
        responder = { send: vi.fn() };
        logger = { error: vi.fn() };
        req = { baseUrl: '/api/v1/health', path: '/' };
        res = {};
        middleware = new ErrorHandlerMiddleware(mapper, responder, logger);
    });

    describe('handle', () => {
        describe('GIVEN an error that maps to a server problem', () => {
            describe('WHEN handling it', () => {
                it('THEN maps it with the request path AND logs it AND sends the problem', () => {
                    const error = new Error('boom');
                    const problem = { status: 500 };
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
                    const problem = { status: 400 };
                    mapper.toProblem.mockReturnValue(problem);

                    middleware.handle({ status: 400 }, req, res, vi.fn());

                    expect(logger.error).not.toHaveBeenCalled();
                    expect(responder.send).toHaveBeenCalledExactlyOnceWith(res, problem);
                });
            });
        });
    });
});
