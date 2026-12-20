import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NotFoundMiddleware } from './not-found.middleware.ts';

describe('NotFoundMiddleware', () => {
    let mapper: any;
    let responder: any;
    let middleware: NotFoundMiddleware;

    beforeEach(() => {
        mapper = { notFound: vi.fn() };
        responder = { send: vi.fn() };
        middleware = new NotFoundMiddleware(mapper, responder);
    });

    describe('handle', () => {
        describe('GIVEN a request no router handled', () => {
            describe('WHEN handling it', () => {
                it('THEN sends a not found problem for its path', () => {
                    const req: any = { baseUrl: '', path: '/nope' };
                    const res: any = {};
                    const problem = { status: 404 };
                    mapper.notFound.mockReturnValue(problem);

                    middleware.handle(req, res);

                    expect(mapper.notFound).toHaveBeenCalledExactlyOnceWith('/nope');
                    expect(responder.send).toHaveBeenCalledExactlyOnceWith(res, problem);
                });
            });
        });
    });
});
