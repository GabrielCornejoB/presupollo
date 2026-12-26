import { Button } from '#components/ui/button.tsx';
import { useErrorText } from '#hooks/use-error-text.ts';
import { CircleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ErrorStateProps {
    error: Error;
    isRetrying: boolean;
    onRetry: () => void;
}

export function ErrorState({ error, isRetrying, onRetry }: ErrorStateProps) {
    const { t } = useTranslation();
    const { title, detail } = useErrorText()(error);

    return (
        <div className="flex flex-col items-center gap-4 px-8 pt-30 text-center">
            <span className="flex size-16 items-center justify-center rounded-[20px] bg-muted text-neutral-600">
                <CircleAlert className="size-7" aria-hidden />
            </span>
            <div role="alert" className="flex flex-col gap-1.5">
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="text-neutral-600">{detail}</p>
            </div>
            <Button size="xl" className="w-50" disabled={isRetrying} onClick={onRetry}>
                {isRetrying ? t('errors.trying') : t('errors.tryAgain')}
            </Button>
        </div>
    );
}
