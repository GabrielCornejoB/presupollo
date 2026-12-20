import { describe, expect, it, vi } from 'vitest';

import type { AppInfoDrizzleDao } from '../daos/app-info.drizzle-dao.ts';
import type { Database } from '../database/database.ts';
import { appInfoSeed } from './app-info.seed.ts';
import { DrizzleSeeder } from './drizzle-seeder.ts';

describe('DrizzleSeeder', () => {
    it('inserts the built-in app_info row if missing, in one transaction', () => {
        const tx = {} as Database;
        const db = { transaction: (run: (tx: Database) => void) => run(tx) } as Database;
        const insertIfMissing = vi.fn();
        const seeder = new DrizzleSeeder(db, { insertIfMissing } as unknown as AppInfoDrizzleDao);

        seeder.seed();

        expect(insertIfMissing).toHaveBeenCalledWith(tx, appInfoSeed);
    });
});
