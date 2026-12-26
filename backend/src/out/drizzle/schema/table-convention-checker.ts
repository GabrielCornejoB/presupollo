import { getTableConfig, type SQLiteColumn, type SQLiteTable } from 'drizzle-orm/sqlite-core';

interface ExpectedColumn {
    type: string;
    notNull: boolean;
}

const SYNC_COLUMNS: Record<string, ExpectedColumn> = {
    id: { type: 'text', notNull: true },
    created_at: { type: 'text', notNull: true },
    updated_at: { type: 'text', notNull: true },
    deleted_at: { type: 'text', notNull: false },
    version: { type: 'integer', notNull: true },
};

const FRACTIONAL_TYPES = ['real', 'numeric', 'double', 'float', 'decimal'];
const MONEY_WORDS = /(^|_)(amount|price|balance|cost|fee)(_|$)/;

// NFR-4, NFR-6: the data conventions in docs/data-conventions.md, checked on every table.
export class TableConventionChecker {
    check(table: SQLiteTable): string[] {
        const { name, columns } = getTableConfig(table);
        const byName = new Map(columns.map((column) => [column.name, column]));
        return [
            ...this.checkSyncColumns(byName),
            ...columns.flatMap((column) => this.checkMoney(column, byName)),
        ].map((violation) => `${name}: ${violation}`);
    }

    private checkSyncColumns(byName: Map<string, SQLiteColumn>): string[] {
        const violations: string[] = [];
        for (const [name, expected] of Object.entries(SYNC_COLUMNS)) {
            const column = byName.get(name);
            if (!column) violations.push(`missing sync column ${name}`);
            else if (column.getSQLType() !== expected.type || column.notNull !== expected.notNull)
                violations.push(`${name} must be ${this.describe(expected)}`);
        }
        if (byName.get('id')?.primary === false) violations.push('id must be the primary key');
        return violations;
    }

    private checkMoney(column: SQLiteColumn, byName: Map<string, SQLiteColumn>): string[] {
        const type = column.getSQLType().toLowerCase();
        if (FRACTIONAL_TYPES.some((fractional) => type.startsWith(fractional)))
            return [`${column.name} is ${type}; money is an integer *_minor column`];
        if (column.name.endsWith('_minor')) return this.checkMinorUnits(column, byName);
        if (MONEY_WORDS.test(column.name) && !column.name.endsWith('_currency'))
            return [`${column.name} looks like money; name it *_minor with a currency column`];
        return [];
    }

    private checkMinorUnits(column: SQLiteColumn, byName: Map<string, SQLiteColumn>): string[] {
        const violations: string[] = [];
        if (column.getSQLType() !== 'integer') violations.push(`${column.name} must be an integer`);
        const prefix = column.name.slice(0, -'_minor'.length);
        const currency = byName.get(`${prefix}_currency`) ?? byName.get('currency');
        if (currency?.getSQLType() !== 'text')
            violations.push(`${column.name} has no text currency or ${prefix}_currency column`);
        return violations;
    }

    private describe(expected: ExpectedColumn): string {
        return `${expected.notNull ? 'not null' : 'nullable'} ${expected.type}`;
    }
}
