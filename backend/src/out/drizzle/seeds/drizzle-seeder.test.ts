import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mocked } from 'vitest';

import type { AppInfoDrizzleDao } from '../daos/app-info.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import { appInfoSeed } from './app-info.seed.ts';
import { DrizzleSeeder } from './drizzle-seeder.ts';

describe('DrizzleSeeder', () => {
    let tx: Database;
    let db: Mocked<Database>;
    let appInfo: Mocked<AppInfoDrizzleDao>;
    let seeder: DrizzleSeeder;

    beforeEach(() => {
        tx = {} as any;
        db = { transaction: vi.fn((run: (tx: Database) => void) => run(tx)) } as any;
        appInfo = { insertIfMissing: vi.fn() } as any;
        seeder = new DrizzleSeeder(db, appInfo);
    });

    describe('seed', () => {
        describe('GIVEN any database', () => {
            describe('WHEN seeding', () => {
                it('THEN opens one transaction AND inserts the built-in app_info row if missing', () => {
                    seeder.seed();

                    expect(db.transaction).toHaveBeenCalledOnce();
                    expect(appInfo.insertIfMissing).toHaveBeenCalledExactlyOnceWith(
                        tx,
                        appInfoSeed,
                    );
                });
            });
        });
    });
});
