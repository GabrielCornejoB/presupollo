import { Button } from '#components/ui/button.tsx';
import { chooseLanguage } from '#i18n/i18n.ts';
import { languages } from '#i18n/language.logic.ts';
import { useTranslation } from 'react-i18next';

export function LanguageSwitch() {
    const { t, i18n } = useTranslation();

    return (
        <fieldset className="flex gap-2">
            <legend className="sr-only">{t('language.label')}</legend>
            {languages.map((language) => (
                <Button
                    key={language}
                    lang={language}
                    variant={i18n.language === language ? 'secondary' : 'ghost'}
                    aria-pressed={i18n.language === language}
                    onClick={() => void chooseLanguage(language)}
                >
                    {t(`language.${language}`)}
                </Button>
            ))}
        </fieldset>
    );
}
