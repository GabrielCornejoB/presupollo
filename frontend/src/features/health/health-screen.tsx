import { Link } from '@tanstack/react-router';
import { ApiProblem } from '#api/api-result.ts';
import { Alert, AlertDescription, AlertTitle } from '#components/ui/alert.tsx';
import { Button } from '#components/ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from '#components/ui/card.tsx';
import { Skeleton } from '#components/ui/skeleton.tsx';
import { CircleAlert, CircleCheck } from 'lucide-react';

import { useHealth } from './use-health.ts';

const unreachable = {
    title: 'The API is not reachable',
    detail: 'Check that the backend is running, then try again.',
};

export function HealthScreen() {
    const { data, error, isPending, isFetching, refetch } = useHealth();

    function content() {
        if (isPending) return <Skeleton className="h-40 w-full rounded-xl" />;

        if (error) {
            // decisions/010: a problem's texts are shown as they come.
            const { title, detail } = error instanceof ApiProblem ? error.problem : unreachable;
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
                        {isFetching ? 'Checking…' : 'Try again'}
                    </Button>
                </div>
            );
        }

        const rows = [
            { label: 'App', value: data.name },
            { label: 'App version', value: data.appVersion },
            { label: 'Build', value: data.buildVersion },
        ];
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CircleCheck className="size-5 text-green-600" aria-hidden />
                        API and database are up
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
                <h1 className="font-heading text-2xl font-semibold">Health</h1>
                <Link
                    to="/"
                    className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                    Home
                </Link>
            </header>
            <section aria-live="polite" aria-busy={isFetching}>
                {content()}
            </section>
        </main>
    );
}
