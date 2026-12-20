import { Link } from '@tanstack/react-router';
import { Skeleton } from '#components/ui/skeleton.tsx';

import { HealthFailure } from './components/health-failure.tsx';
import { HealthStatus } from './components/health-status.tsx';
import { toHealthError } from './health.logic.ts';
import { useHealth } from './use-health.ts';

export function HealthScreen() {
    const { data, error, isPending, isFetching, refetch } = useHealth();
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
                {isPending ? (
                    <Skeleton className="h-40 w-full rounded-xl" />
                ) : error ? (
                    <HealthFailure
                        error={toHealthError(error)}
                        retrying={isFetching}
                        onRetry={() => void refetch()}
                    />
                ) : (
                    <HealthStatus health={data} />
                )}
            </section>
        </main>
    );
}
