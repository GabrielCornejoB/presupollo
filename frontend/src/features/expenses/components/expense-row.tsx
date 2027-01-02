import { Link } from '@tanstack/react-router';
import type { components } from '#api/schema.d.ts';
import { CategoryIcon } from '#components/category-icon.tsx';
import { formatAmount } from '#lib/amount.ts';
import { useTranslation } from 'react-i18next';

type Transaction = components['schemas']['Transaction'];
type Category = components['schemas']['Category'];

interface ExpenseRowProps {
    expense: Transaction;
    category: Category | undefined;
    color: components['schemas']['GroupColor'];
}

export function ExpenseRow({ expense, category, color }: ExpenseRowProps) {
    const { i18n } = useTranslation();

    return (
        <li className="border-b border-neutral-100 md:last:border-b-0">
            <Link
                to="/expenses/$expenseId"
                params={{ expenseId: expense.id }}
                className="flex min-h-16 items-center gap-3 px-5 py-2 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset md:px-4"
            >
                <CategoryIcon icon={category?.icon ?? 'circle_question_mark'} color={color} />
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">
                        {expense.description ?? category?.name}
                    </span>
                    {expense.description && (
                        <span className="truncate text-[0.8125rem] text-neutral-500">
                            {category?.name}
                        </span>
                    )}
                </span>
                <span className="font-medium whitespace-nowrap tabular-nums">
                    {formatAmount(expense.amount.amountMinor, i18n.language)}
                </span>
            </Link>
        </li>
    );
}
