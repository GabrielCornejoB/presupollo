import { Card, CardContent, CardHeader, CardTitle } from '#components/ui/card.tsx';
import { CircleCheck } from 'lucide-react';

import type { Health } from '../health.model.ts';

interface HealthStatusProps {
    health: Health;
}

export function HealthStatus({ health }: HealthStatusProps) {
    const rows = [
        { label: 'App', value: health.name },
        { label: 'App version', value: health.appVersion },
        { label: 'Build', value: health.buildVersion },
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
