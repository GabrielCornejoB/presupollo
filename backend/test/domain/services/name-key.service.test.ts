import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';

import { NameAlreadyExistsError } from '#domain/errors/already-exists.error.ts';
import { NameKeyService } from '#domain/services/name-key.service.ts';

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

    describe('toFreeName', () => {
        let findByNameKey: Mock<(nameKey: string) => Promise<{ id: string } | null>>;

        beforeEach(() => {
            findByNameKey = vi.fn();
        });

        describe('GIVEN a name no record has', () => {
            describe('WHEN creating a record with it', () => {
                it('THEN looks it up by its key AND returns it trimmed, with the key', async () => {
                    findByNameKey.mockResolvedValue(null);

                    const names = await service.toFreeName(
                        'category',
                        ' Eating  Out ',
                        findByNameKey,
                    );

                    expect(findByNameKey).toHaveBeenCalledExactlyOnceWith('eating out');
                    expect(names).toEqual({ name: 'Eating  Out', nameKey: 'eating out' });
                });
            });
        });

        describe('GIVEN a name that a record has', () => {
            describe('WHEN creating a record with it', () => {
                it('THEN throws a name already exists error', async () => {
                    findByNameKey.mockResolvedValue({ id: 'b' });

                    const act = service.toFreeName('category', 'Food', findByNameKey);

                    await expect(act).rejects.toThrow(new NameAlreadyExistsError('category'));
                });
            });
        });

        describe('GIVEN a name that another record has', () => {
            describe('WHEN editing a record with it', () => {
                it('THEN throws a name already exists error', async () => {
                    findByNameKey.mockResolvedValue({ id: 'b' });

                    const act = service.toFreeName('category', 'Food', findByNameKey, 'a');

                    await expect(act).rejects.toThrow(new NameAlreadyExistsError('category'));
                });
            });
        });

        describe('GIVEN the name the record already has', () => {
            describe('WHEN editing a record with it', () => {
                it('THEN returns it trimmed, with its key', async () => {
                    findByNameKey.mockResolvedValue({ id: 'a' });

                    const names = await service.toFreeName(
                        'category',
                        ' Eating  Out ',
                        findByNameKey,
                        'a',
                    );

                    expect(findByNameKey).toHaveBeenCalledExactlyOnceWith('eating out');
                    expect(names).toEqual({ name: 'Eating  Out', nameKey: 'eating out' });
                });
            });
        });
    });
});
