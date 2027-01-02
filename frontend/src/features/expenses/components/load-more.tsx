import { Button } from '#components/ui/button.tsx';
import { LoaderCircle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

interface LoadMoreProps {
    hasFailed: boolean;
    onLoadMore: () => void;
}

/** The end of a list with more to load, which loads it when scrolled into view. */
export function LoadMore({ hasFailed, onLoadMore }: LoadMoreProps) {
    const { t } = useTranslation();
    const end = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (hasFailed || !end.current) return undefined;
        const observer = new IntersectionObserver(
            ([entry]) => entry?.isIntersecting && onLoadMore(),
            { rootMargin: '200px' },
        );
        observer.observe(end.current);
        return () => observer.disconnect();
    }, [hasFailed, onLoadMore]);

    if (hasFailed) {
        return (
            <div className="mx-5 my-4 flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 py-2 pr-2 pl-3.5 md:mx-0">
                <p role="alert" className="text-destructive">
                    {t('expenses.loadMoreFailed')}
                </p>
                <Button variant="ghost" size="xl" onClick={onLoadMore}>
                    {t('errors.tryAgain')}
                </Button>
            </div>
        );
    }

    return (
        <div ref={end} className="flex items-center justify-center gap-2 py-5 text-neutral-500">
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
            <output>{t('expenses.loadingMore')}</output>
        </div>
    );
}
