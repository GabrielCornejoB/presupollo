import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import { ServiceUnavailableError } from '#domain/errors/service-unavailable.error.ts';
import type { AppInfoRepository } from '#domain/ports/app-info.repository.ts';
import type { MigrationRepository } from '#domain/ports/migration.repository.ts';
import { HealthUseCase } from '#domain/use-cases/health.use-case.ts';

describe('HealthUseCase', () => {
    let appInfo: Mocked<AppInfoRepository>;
    let migrations: Mocked<MigrationRepository>;
    let useCase: HealthUseCase;

    beforeEach(() => {
        appInfo = { find: vi.fn() };
        migrations = { countPending: vi.fn() };
        useCase = new HealthUseCase(appInfo, migrations, 'abc1234');
    });

    describe('check', () => {
        describe('GIVEN no pending migrations AND the app info exists', () => {
            describe('WHEN checking', () => {
                it('THEN returns the app info with the build version', async () => {
                    migrations.countPending.mockResolvedValue(0);
                    appInfo.find.mockResolvedValue({
                        id: 'a1',
                        name: 'Presupollo',
                        appVersion: '1.2.0',
                    });

                    const health = await useCase.check();

                    expect(health).toEqual({
                        name: 'Presupollo',
                        appVersion: '1.2.0',
                        buildVersion: 'abc1234',
                    });
                });
            });
        });

        describe('GIVEN pending migrations', () => {
            describe('WHEN checking', () => {
                it('THEN throws a service unavailable error for the migrations AND skips reading the app info', async () => {
                    migrations.countPending.mockResolvedValue(2);

                    const act = useCase.check();

                    await expect(act).rejects.toMatchObject({
                        id: 'SERVICE_UNAVAILABLE',
                        params: { reason: 'migrations_pending' },
                    });
                    expect(appInfo.find).not.toHaveBeenCalled();
                });
            });
        });

        describe('GIVEN the app info is missing', () => {
            describe('WHEN checking', () => {
                it('THEN throws a service unavailable error for the missing app info', async () => {
                    migrations.countPending.mockResolvedValue(0);
                    appInfo.find.mockResolvedValue(null);

                    const act = useCase.check();

                    await expect(act).rejects.toMatchObject({
                        params: { reason: 'app_info_missing' },
                    });
                });
            });
        });

        describe('GIVEN counting migrations fails', () => {
            describe('WHEN checking', () => {
                it('THEN throws a service unavailable error for the database AND keeps the failure as its cause', async () => {
                    const failure = new Error('SQLITE_CANTOPEN');
                    migrations.countPending.mockRejectedValue(failure);

                    const act = useCase.check();

                    await expect(act).rejects.toThrow(ServiceUnavailableError);
                    await expect(act).rejects.toMatchObject({
                        params: { reason: 'database_unreachable' },
                        cause: failure,
                    });
                });
            });
        });

        describe('GIVEN reading the app info fails', () => {
            describe('WHEN checking', () => {
                it('THEN throws a service unavailable error for the database', async () => {
                    migrations.countPending.mockResolvedValue(0);
                    appInfo.find.mockRejectedValue(new Error('disk I/O error'));

                    const act = useCase.check();

                    await expect(act).rejects.toMatchObject({
                        params: { reason: 'database_unreachable' },
                    });
                });
            });
        });
    });
});
