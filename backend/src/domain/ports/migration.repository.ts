export interface MigrationRepository {
    countPending(): Promise<number>;
}
