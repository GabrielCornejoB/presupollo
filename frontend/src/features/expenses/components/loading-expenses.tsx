import { Skeleton } from '#components/ui/skeleton.tsx';
import { useTranslation } from 'react-i18next';

export function LoadingExpenses() {
    const { t } = useTranslation();

    return (
        <>
            <output className="sr-only">{t('expenses.loading')}</output>
            <div aria-hidden className="flex flex-col md:gap-6">
                {[2, 3].map((rows) => (
                    <div key={rows}>
                        <Skeleton className="mx-5 mt-4 mb-2 h-3 w-20 md:mx-0" />
                        <div className="md:rounded-[10px] md:border">
                            {Array.from({ length: rows }, (_, row) => (
                                <div
                                    key={row}
                                    className="flex h-16 items-center gap-3 border-b border-neutral-100 px-5 md:px-4 md:last:border-b-0"
                                >
                                    <Skeleton className="size-9 rounded-[11px]" />
                                    <div className="flex flex-1 flex-col gap-2">
                                        <Skeleton className="h-3.5 w-36" />
                                        <Skeleton className="h-2.5 w-16" />
                                    </div>
                                    <Skeleton className="h-3.5 w-16" />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}
