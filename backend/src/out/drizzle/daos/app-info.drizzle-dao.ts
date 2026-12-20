import { appInfo } from '../schema/app-info.table.ts';
import { SyncTableDrizzleDao } from './sync-table.drizzle-dao.ts';

export class AppInfoDrizzleDao extends SyncTableDrizzleDao<typeof appInfo> {
    constructor() {
        super(appInfo);
    }
}
