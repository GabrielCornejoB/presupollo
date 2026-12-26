import { Screen } from '#components/screen.tsx';
import { useTranslation } from 'react-i18next';

export function ExpenseListScreen() {
    const { t } = useTranslation();

    return (
        <Screen title={t('expenses.title')}>
            <div className="flex flex-col gap-1.5 px-8 pt-30 text-center">
                <h2 className="text-lg font-semibold">{t('expenses.comingSoon')}</h2>
                <p className="text-neutral-600">{t('expenses.comingSoonDetail')}</p>
            </div>
        </Screen>
    );
}
