import { ApiProblem } from '#api/api-result.ts';
import { useTranslation } from 'react-i18next';

export function useErrorText() {
    const { t } = useTranslation();

    return (error: Error): { title: string; detail: string } =>
        error instanceof ApiProblem
            ? error.problem
            : { title: t('errors.unreachableTitle'), detail: t('errors.unreachableDetail') };
}
