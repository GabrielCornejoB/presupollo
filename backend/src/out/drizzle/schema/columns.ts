import { integer, text } from 'drizzle-orm/sqlite-core';
import { v7 as uuidv7 } from 'uuid';

export const nowUtc = () => new Date().toISOString();

// NFR-4: every table spreads these in. NFR-9: an owner_id can be added here later.
export const syncColumns = {
    id: text('id')
        .primaryKey()
        .$defaultFn(() => uuidv7()),
    createdAt: text('created_at').notNull().$defaultFn(nowUtc),
    updatedAt: text('updated_at').notNull().$defaultFn(nowUtc),
    deletedAt: text('deleted_at'),
    version: integer('version').notNull().default(1),
};

// NFR-6: money is an integer `<name>_minor` column in minor units, never a float...
export const moneyMinor = (name: string) => integer(`${name}_minor`).notNull();

// ...next to the ISO 4217 code of its currency.
export const currencyCode = (name = 'currency') => text(name).notNull();
