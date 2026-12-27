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
import { CircleAlert, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface FormDialogProps {
    title: string;
    open: boolean;
    error: Error | null;
    isSaving: boolean;
    children: ReactNode;
    onSubmit: () => void;
    onClose: () => void;
    onClosed: () => void;
}

/** A sheet on the phone and a dialog on desktop. */
export function FormDialog(props: FormDialogProps) {
    const { title, open, error, isSaving, children, onSubmit, onClose, onClosed } = props;
    const { t } = useTranslation();
    const errorText = useErrorText();
    const problem = error && errorText(error);

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => !isOpen && onClose()}
            onOpenChangeComplete={(isOpen) => !isOpen && onClosed()}
        >
            <DialogContent aria-describedby={undefined}>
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
