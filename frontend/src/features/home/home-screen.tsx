import { Link } from '@tanstack/react-router';
import { LanguageSwitch } from '#components/language-switch.tsx';
import { buttonVariants } from '#components/ui/button.tsx';
import { useTranslation } from 'react-i18next';

export function HomeScreen() {
    const { t } = useTranslation();

    return (
        <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-4">
            <h1 className="font-heading text-2xl font-semibold">{t('appName')}</h1>
            <Link to="/health" className={buttonVariants({ size: 'lg' })}>
                {t('home.checkApi')}
            </Link>
            <LanguageSwitch />
        </main>
    );
}
