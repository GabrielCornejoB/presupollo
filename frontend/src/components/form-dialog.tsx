import { Alert, AlertDescription, AlertTitle } from '#components/ui/alert.tsx';
import { Button } from '#components/ui/button.tsx';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '#components/ui/dialog.tsx';
import { useErrorText } from '#hooks/use-error-text.ts';
import { CircleAlert, Trash2, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface FormDialogProps {
    title: string;
    open: boolean;
    error: Error | null;
    isSaving: boolean;
    children: ReactNode;
    /** The button that asks to delete the record being edited. */
    deleteAction?: { label: string; onClick: () => void } | undefined;
    onSubmit: () => void;
    onClose: () => void;
    onClosed: () => void;
}

/** A sheet on the phone and a dialog on desktop. */
export function FormDialog(props: FormDialogProps) {
    const { title, open, error, isSaving, children, deleteAction } = props;
    const { onSubmit, onClose, onClosed } = props;
    const { t } = useTranslation();
    const errorText = useErrorText();
    const problem = error && errorText(error);

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => !isOpen && onClose()}
            onOpenChangeComplete={(isOpen) => !isOpen && onClosed()}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogClose render={<Button variant="secondary" size="icon-xl" />}>
                        <X aria-hidden />
                        <span className="sr-only">{t('form.close')}</span>
                    </DialogClose>
                </DialogHeader>
                {problem && (
                    <Alert variant="destructive">
                        <CircleAlert aria-hidden />
                        <AlertTitle>{problem.title}</AlertTitle>
                        <AlertDescription>{problem.detail}</AlertDescription>
                    </Alert>
                )}
                <form
                    noValidate
                    className="flex flex-col gap-5"
                    onSubmit={(event) => {
                        event.preventDefault();
                        onSubmit();
                    }}
                >
                    {children}
                    <div className="flex justify-end gap-3">
                        {deleteAction && (
                            <Button
                                variant="outline"
                                size="xl"
                                className="aspect-square px-0 text-destructive hover:text-destructive md:mr-auto"
                                aria-label={deleteAction.label}
                                onClick={deleteAction.onClick}
                            >
                                <Trash2 className="size-5" aria-hidden />
                            </Button>
                        )}
                        <DialogClose
                            render={
                                <Button variant="outline" size="xl" className="max-md:hidden" />
                            }
                        >
                            {t('form.cancel')}
                        </DialogClose>
                        <Button
                            type="submit"
                            size="xl"
                            className="max-md:flex-1"
                            disabled={isSaving}
                        >
                            {isSaving ? t('form.saving') : t('form.save')}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
