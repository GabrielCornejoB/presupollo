import { Alert, AlertDescription, AlertTitle } from '#components/ui/alert.tsx';
import { Button } from '#components/ui/button.tsx';
import { CircleAlert } from 'lucide-react';

import type { HealthError } from '../health.model.ts';

interface HealthFailureProps {
    error: HealthError;
    retrying: boolean;
    onRetry: () => void;
}

export function HealthFailure({ error, retrying, onRetry }: HealthFailureProps) {
    const { title, detail } =
        error.kind === 'problem'
            ? error
            : {
                  title: 'The API is not reachable',
                  detail: 'Check that the backend is running, then try again.',
              };
    return (
        <div className="flex flex-col gap-4">
            <Alert variant="destructive">
                <CircleAlert aria-hidden />
                <AlertTitle>{title}</AlertTitle>
                <AlertDescription>{detail}</AlertDescription>
            </Alert>
            <Button size="lg" className="w-full" disabled={retrying} onClick={onRetry}>
                {retrying ? 'Checking…' : 'Try again'}
            </Button>
        </div>
    );
}
