import { beforeEach, describe, expect, it, vi } from 'vitest';

import { appInfoSeed } from './app-info.seed.ts';
import { DrizzleSeeder } from './drizzle-seeder.ts';

describe('DrizzleSeeder', () => {
    let tx: any;
    let db: any;
    let appInfo: any;
    let seeder: DrizzleSeeder;

    beforeEach(() => {
        tx = {};
        db = { transaction: vi.fn((run: (tx: any) => void) => run(tx)) };
        appInfo = { insertIfMissing: vi.fn() };
        seeder = new DrizzleSeeder(db, appInfo);
    });

    describe('seed', () => {
        describe('GIVEN any database', () => {
            describe('WHEN seeding', () => {
                it('THEN inserts the built-in app_info row if missing', () => {
                    seeder.seed();

                    expect(appInfo.insertIfMissing).toHaveBeenCalledExactlyOnceWith(
                        tx,
                        appInfoSeed,
                    );
                });

                it('THEN writes inside one transaction', () => {
                    seeder.seed();

                    expect(db.transaction).toHaveBeenCalledOnce();
                });
            });
        });
    });
});
