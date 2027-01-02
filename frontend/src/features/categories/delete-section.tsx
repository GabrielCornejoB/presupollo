import type { components } from '#api/schema.d.ts';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '#components/ui/alert-dialog.tsx';
import { Alert, AlertDescription, AlertTitle } from '#components/ui/alert.tsx';
import { Button } from '#components/ui/button.tsx';
import { Skeleton } from '#components/ui/skeleton.tsx';
import { useErrorText } from '#hooks/use-error-text.ts';
import { CircleAlert } from 'lucide-react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { useDeleteCategory } from './hooks/use-delete-category.ts';
import { useDeleteGroup } from './hooks/use-delete-group.ts';
import { useDeletionImpact } from './hooks/use-deletion-impact.ts';

type Category = components['schemas']['Category'];
type CategoryGroup = components['schemas']['CategoryGroup'];

interface DeleteSectionProps {
    record: Category | CategoryGroup;
    onClosed: () => void;
}

/** The warning shown before deleting a category or a group. */
export function DeleteSection({ record, onClosed }: DeleteSectionProps) {
    const { t } = useTranslation();
    const errorText = useErrorText();
    const impact = useDeletionImpact(record);
    const deleteCategory = useDeleteCategory();
    const deleteGroup = useDeleteGroup();
    const [isOpen, setIsOpen] = useState(true);

    const isCategory = 'groupId' in record;
    const deletion = isCategory ? deleteCategory : deleteGroup;
    const error = deletion.error ?? impact.error;
    const problem = error && errorText(error);
    const count = impact.data;

    function confirm() {
        deletion.mutate(record.id, { onSuccess: () => setIsOpen(false) });
    }

    function message() {
        if (problem) {
            return (
                <Alert variant="destructive">
                    <CircleAlert aria-hidden />
                    <AlertTitle>{problem.title}</AlertTitle>
                    <AlertDescription>
                        <p>{problem.detail}</p>
                        {deletion.error && <p>{t('delete.nothingDeleted')}</p>}
                    </AlertDescription>
                </Alert>
            );
        }
        if (count === undefined) {
            return (
                <>
                    <p>{t('delete.checking')}</p>
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-3.5 w-3/5" />
                </>
            );
        }
        return (
            <>
                <p>
                    <Trans
                        t={t}
                        i18nKey={isCategory ? 'delete.category' : 'delete.group'}
                        count={count}
                        components={{ strong: <strong className="text-foreground" /> }}
                    />
                </p>
                <p>{t('delete.cannotUndo')}</p>
            </>
        );
    }

    function action() {
        if (error) {
            return (
                <Button
                    size="xl"
                    disabled={deletion.isPending}
                    onClick={deletion.error ? confirm : () => void impact.refetch()}
                >
                    {t('errors.tryAgain')}
                </Button>
            );
        }
        return (
            <Button
                size="xl"
                className="bg-destructive text-white hover:bg-destructive/90"
                disabled={count === undefined || deletion.isPending}
                onClick={confirm}
            >
                {t(deletion.isPending ? 'delete.deleting' : 'delete.confirm')}
            </Button>
        );
    }

    return (
        <AlertDialog
            open={isOpen}
            onOpenChange={setIsOpen}
            onOpenChangeComplete={(open) => !open && onClosed()}
        >
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{t('delete.title', { name: record.name })}</AlertDialogTitle>
                    <AlertDialogDescription render={<div />}>{message()}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel render={<Button variant="outline" size="xl" />}>
                        {t('form.cancel')}
                    </AlertDialogCancel>
                    {action()}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
