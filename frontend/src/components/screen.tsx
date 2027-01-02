import type { ReactNode } from 'react';

interface ScreenProps {
    title: string;
    actions?: ReactNode;
    children: ReactNode;
}

export function Screen({ title, actions, children }: ScreenProps) {
    return (
        <main className="mx-auto flex w-full max-w-236 flex-col pb-42 md:gap-6 md:px-8 md:pt-7 md:pb-12">
            <header className="flex min-h-11 flex-wrap items-center justify-between gap-4 px-5 pt-5 pb-3 md:p-0">
                <h1 className="font-heading text-[1.625rem] font-semibold tracking-tight md:text-[1.75rem]">
                    {title}
                </h1>
                {actions}
            </header>
            {children}
        </main>
    );
}
