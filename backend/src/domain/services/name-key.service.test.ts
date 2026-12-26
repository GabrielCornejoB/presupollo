import { beforeEach, describe, expect, it } from 'vitest';

import { NameAlreadyExistsError } from '../errors/already-exists.error.ts';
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

    describe('checkIsFree', () => {
        describe('GIVEN no record has the name', () => {
            describe('WHEN checking it', () => {
                it('THEN does not throw', () => {
                    const nameOwner = null;

                    const act = () => service.checkIsFree('category', nameOwner);

                    expect(act).not.toThrow();
                });
            });
        });

        describe('GIVEN another record has the name', () => {
            describe('WHEN checking it for an edited record', () => {
                it('THEN throws a name already exists error', () => {
                    const nameOwner = { id: 'b' };

                    const act = () => service.checkIsFree('category', nameOwner, 'a');

                    expect(act).toThrow(new NameAlreadyExistsError('category'));
                });
            });
        });

        describe('GIVEN the edited record itself has the name', () => {
            describe('WHEN checking it', () => {
                it('THEN does not throw', () => {
                    const nameOwner = { id: 'a' };

                    const act = () => service.checkIsFree('category', nameOwner, 'a');

                    expect(act).not.toThrow();
                });
            });
        });
    });
});
