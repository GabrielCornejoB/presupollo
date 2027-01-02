import { Router } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { ApiDocsHandler } from '#in/http/handlers/api-docs.handler.ts';
import { ApiDocsRouter } from '#in/http/routers/api-docs.router.ts';

vi.mock('express');

describe('ApiDocsRouter', () => {
    let expressRouter: Mocked<Router>;

    beforeEach(() => {
        expressRouter = { get: vi.fn() } as any;
        vi.mocked(Router).mockReturnValue(expressRouter);
    });

    describe('constructor', () => {
        describe('GIVEN a handler', () => {
            describe('WHEN building the router', () => {
                it('THEN mounts at /docs AND routes the page and the contract', () => {
                    const handler: ApiDocsHandler = {
                        getPage: vi.fn(),
                        getContract: vi.fn(),
                    } as any;

                    const router = new ApiDocsRouter(handler);

                    expect(router.basePath).toBe('/docs');
                    expect(expressRouter.get).toHaveBeenCalledWith('/', handler.getPage);
                    expect(expressRouter.get).toHaveBeenCalledWith(
                        '/openapi.yaml',
                        handler.getContract,
                    );
                });
            });
        });
    });
});
