import { Link } from '@tanstack/react-router';
import { ApiProblem } from '#api/api-result.ts';
import { Alert, AlertDescription, AlertTitle } from '#components/ui/alert.tsx';
import { Button } from '#components/ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from '#components/ui/card.tsx';
import { Skeleton } from '#components/ui/skeleton.tsx';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useHealth } from './use-health.ts';

export function HealthScreen() {
    const { t } = useTranslation();
    const { data, error, isPending, isFetching, refetch } = useHealth();

    function content() {
        if (isPending) return <Skeleton className="h-40 w-full rounded-xl" />;

        if (error) {
            const { title, detail } =
                error instanceof ApiProblem
                    ? error.problem
                    : {
                          title: t('health.unreachableTitle'),
                          detail: t('health.unreachableDetail'),
                      };
            return (
                <div className="flex flex-col gap-4">
                    <Alert variant="destructive">
                        <CircleAlert aria-hidden />
                        <AlertTitle>{title}</AlertTitle>
                        <AlertDescription>{detail}</AlertDescription>
                    </Alert>
                    <Button
                        size="lg"
                        className="w-full"
                        disabled={isFetching}
                        onClick={() => void refetch()}
                    >
                        {isFetching ? t('health.checking') : t('health.tryAgain')}
                    </Button>
                </div>
            );
        }

        const rows = [
            { label: t('health.appName'), value: data.name },
            { label: t('health.appVersion'), value: data.appVersion },
            { label: t('health.buildVersion'), value: data.buildVersion },
        ];
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CircleCheck className="size-5 text-green-600" aria-hidden />
                        {t('health.up')}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                        {rows.map(({ label, value }) => (
                            <div key={label} className="contents">
                                <dt className="text-muted-foreground">{label}</dt>
                                <dd className="font-medium break-all">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </CardContent>
            </Card>
        );
    }

    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 p-4">
            <header className="flex items-center justify-between">
                <h1 className="font-heading text-2xl font-semibold">{t('health.title')}</h1>
                <Link
                    to="/"
                    className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                    {t('health.homeLink')}
                </Link>
            </header>
            <section aria-live="polite" aria-busy={isFetching}>
                {content()}
            </section>
        </main>
    );
}
