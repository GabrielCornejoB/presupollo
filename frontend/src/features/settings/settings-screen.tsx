import { Screen } from '#components/screen.tsx';
import { useTranslation } from 'react-i18next';

import { LanguageSwitch } from './components/language-switch.tsx';

export function SettingsScreen() {
    const { t } = useTranslation();

    return (
        <Screen title={t('settings.title')}>
            <section className="flex flex-col gap-2.5 px-5 py-2 md:max-w-110 md:p-0">
                <h2 className="text-sm font-semibold text-neutral-600">{t('language.label')}</h2>
                <LanguageSwitch />
                <p className="text-sm text-muted-foreground">{t('settings.languageHint')}</p>
            </section>
        </Screen>
    );
}
