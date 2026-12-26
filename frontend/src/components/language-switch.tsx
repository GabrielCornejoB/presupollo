import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { chooseLanguage, languages } from '#i18n/i18n.ts';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function LanguageSwitch() {
    const { t, i18n } = useTranslation();
    const current = languages.find((language) => language === i18n.language);

    return (
        <RadioGroup
            aria-label={t('language.label')}
            value={current}
            onValueChange={(language) => void chooseLanguage(language)}
            className="overflow-hidden rounded-[14px] border"
        >
            {languages.map((language) => (
                <Radio.Root
                    key={language}
                    value={language}
                    lang={language}
                    className="flex h-13 w-full cursor-pointer items-center justify-between px-4 -outline-offset-2 not-first:border-t focus-visible:outline-2 focus-visible:outline-ring data-checked:font-semibold"
                >
                    {t(`language.${language}`)}
                    <Radio.Indicator>
                        <Check className="size-5 text-highlight" aria-hidden />
                    </Radio.Indicator>
                </Radio.Root>
            ))}
        </RadioGroup>
    );
}
