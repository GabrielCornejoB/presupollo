import type { Response } from 'express';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import { ProblemResponder } from './problem-responder.ts';

describe('ProblemResponder', () => {
    let res: Mocked<Response>;
    let responder: ProblemResponder;

    beforeEach(() => {
        res = { status: vi.fn(), type: vi.fn(), set: vi.fn(), json: vi.fn() } as any;
        res.status.mockReturnValue(res);
        res.type.mockReturnValue(res);
        res.set.mockReturnValue(res);
        responder = new ProblemResponder();
    });

    describe('send', () => {
        describe('GIVEN a problem', () => {
            describe('WHEN sending it', () => {
                it('THEN answers with its status as problem+json in English AND varies on Accept-Language', () => {
                    const problem = {
                        type: 't',
                        title: 'x',
                        status: 503,
                        detail: 'y',
                        instance: '/api/v1/health',
                    };

                    responder.send(res, problem);

                    expect(res.status).toHaveBeenCalledExactlyOnceWith(503);
                    expect(res.type).toHaveBeenCalledExactlyOnceWith('application/problem+json');
                    expect(res.set).toHaveBeenCalledExactlyOnceWith({
                        'Content-Language': 'en',
                        Vary: 'Accept-Language',
                    });
                    expect(res.json).toHaveBeenCalledExactlyOnceWith(problem);
                });
            });
        });
    });
});
