import { Link, Outlet } from '@tanstack/react-router';
import { ReceiptText, SlidersVertical, Tag } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const sections = [
    { to: '/expenses', label: 'nav.expenses', icon: ReceiptText },
    { to: '/categories', label: 'nav.categories', icon: Tag },
    { to: '/settings', label: 'nav.settings', icon: SlidersVertical },
] as const;

// NFR-1: a floating bottom bar on the phone, a sidebar from tablet up
export function AppLayout() {
    const { t } = useTranslation();

    return (
        <div className="min-h-dvh md:grid md:grid-cols-[14rem_minmax(0,1fr)]">
            <div className="max-md:contents md:sticky md:top-0 md:h-dvh md:border-r md:bg-sidebar md:px-4 md:py-7">
                <p className="mb-6 px-3 text-lg font-bold tracking-tight max-md:hidden">
                    {t('appName')}
                </p>
                <nav
                    aria-label={t('nav.label')}
                    className="flex gap-1 max-md:fixed max-md:inset-x-5 max-md:bottom-4 max-md:z-20 max-md:rounded-full max-md:border max-md:border-white/80 max-md:bg-neutral-100/40 max-md:p-1.25 max-md:shadow-[0_8px_28px_rgb(0_0_0/0.16),0_0_0_1px_rgb(0_0_0/0.05)] max-md:backdrop-blur-[9px] max-md:backdrop-saturate-180 md:flex-col"
                >
                    {sections.map(({ to, label, icon: Icon }) => (
                        <Link
                            key={to}
                            to={to}
                            className="group flex items-center font-medium text-neutral-700 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-black/8 aria-[current=page]:font-semibold aria-[current=page]:text-foreground max-md:h-13.5 max-md:flex-1 max-md:flex-col max-md:justify-center max-md:gap-0.75 max-md:rounded-full max-md:text-xs md:h-11 md:gap-3 md:rounded-[10px] md:px-3 md:text-[0.9375rem]"
                        >
                            <Icon
                                className="size-5 group-aria-[current=page]:fill-highlight/18 group-aria-[current=page]:text-highlight"
                                aria-hidden
                            />
                            {t(label)}
                        </Link>
                    ))}
                </nav>
            </div>
            <Outlet />
        </div>
    );
}
