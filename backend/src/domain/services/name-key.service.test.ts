import { beforeEach, describe, expect, it } from 'vitest';

import { NameKeyService } from './name-key.service.ts';

describe('NameKeyService', () => {
    let service: NameKeyService;

    beforeEach(() => {
        service = new NameKeyService();
    });

    describe('toKey', () => {
        describe('GIVEN a name with capitals, accents AND extra spaces', () => {
            describe('WHEN computing its key', () => {
                it('THEN ignores the case and the extra spaces AND keeps the accents', () => {
                    const name = '  CAFÉ \t y  Ñame ';

                    const key = service.toKey(name);

                    expect(key).toBe('café y ñame');
                });
            });
        });

        describe('GIVEN an accent written as a separate character', () => {
            describe('WHEN computing its key', () => {
                it('THEN returns the same key as the single-character form', () => {
                    const name = 'Cafe\u0301';

                    const key = service.toKey(name);

                    expect(key).toBe('caf\u00e9');
                });
            });
        });
    });
});
