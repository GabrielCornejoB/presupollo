import { Skeleton } from '#components/ui/skeleton.tsx';
import { useTranslation } from 'react-i18next';

export function LoadingCategories() {
    const { t } = useTranslation();

    return (
        <>
            <output className="sr-only">{t('categories.loading')}</output>
            <div
                aria-hidden
                className="grid items-start md:grid-cols-[repeat(auto-fit,minmax(300px,1fr))] md:gap-5"
            >
                {[2, 3, 4].map((rows) => (
                    <div key={rows} className="md:overflow-hidden md:rounded-xl md:border">
                        <div className="px-5 pt-4 pb-2.5 md:px-4">
                            <Skeleton className="h-3 w-20" />
                        </div>
                        {Array.from({ length: rows }, (_, row) => (
                            <div
                                key={row}
                                className="flex h-13 items-center gap-3 border-b border-neutral-100 px-5 md:px-4"
                            >
                                <Skeleton className="size-9 rounded-[11px]" />
                                <Skeleton className="h-3.5 w-28" />
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </>
    );
}
