import type { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NotFoundError } from '#domain/errors/not-found.error.ts';
import { NotFoundMiddleware } from '#in/http/middlewares/not-found.middleware.ts';

describe('NotFoundMiddleware', () => {
    let middleware: NotFoundMiddleware;

    beforeEach(() => {
        middleware = new NotFoundMiddleware();
    });

    describe('handle', () => {
        describe('GIVEN a request no router handled', () => {
            describe('WHEN handling it', () => {
                it('THEN passes on a not found error for its path', () => {
                    const req: Request = { baseUrl: '', path: '/nope' } as any;
                    const res: Response = {} as any;
                    const next = vi.fn();

                    middleware.handle(req, res, next);

                    expect(next).toHaveBeenCalledExactlyOnceWith(
                        new NotFoundError({ resource: 'path', path: '/nope' }),
                    );
                });
            });
        });
    });
});
