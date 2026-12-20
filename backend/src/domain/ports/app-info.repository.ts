import type { AppInfo } from '../models/app-info.model.ts';

export interface AppInfoRepository {
    find(): Promise<AppInfo | null>;
}
