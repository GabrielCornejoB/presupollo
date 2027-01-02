import type { Request, Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import { ApiDocsHandler } from '#in/http/handlers/api-docs.handler.ts';

describe('ApiDocsHandler', () => {
    let req: Request;
    let res: Mocked<Response>;
    let handler: ApiDocsHandler;

    beforeEach(() => {
        req = {} as any;
        res = { sendFile: vi.fn() } as any;
        handler = new ApiDocsHandler('/app/page.html', '/app/openapi.yaml');
    });

    describe('getPage', () => {
        describe('GIVEN any request', () => {
            describe('WHEN getting the page', () => {
                it('THEN sends the page file', () => {
                    handler.getPage(req, res);

                    expect(res.sendFile).toHaveBeenCalledExactlyOnceWith('/app/page.html');
                });
            });
        });
    });

    describe('getContract', () => {
        describe('GIVEN any request', () => {
            describe('WHEN getting the contract', () => {
                it('THEN sends the contract file', () => {
                    handler.getContract(req, res);

                    expect(res.sendFile).toHaveBeenCalledExactlyOnceWith('/app/openapi.yaml');
                });
            });
        });
    });
});
