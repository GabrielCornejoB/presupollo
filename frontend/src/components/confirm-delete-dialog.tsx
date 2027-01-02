import { AlertDialog } from '@base-ui/react/alert-dialog';
import { Alert, AlertDescription, AlertTitle } from '#components/ui/alert.tsx';
import { Button } from '#components/ui/button.tsx';
import { useErrorText } from '#hooks/use-error-text.ts';
import { CircleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ConfirmDeleteDialogProps {
    open: boolean;
    title: string;
    detail: string;
    error: Error | null;
    isDeleting: boolean;
    onConfirm: () => void;
    onClose: () => void;
}

export function ConfirmDeleteDialog(props: ConfirmDeleteDialogProps) {
    const { open, title, detail, error, isDeleting, onConfirm, onClose } = props;
    const { t } = useTranslation();
    const errorText = useErrorText();
    const problem = error && errorText(error);

    return (
        <AlertDialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <AlertDialog.Portal>
                <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/40 duration-150 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
                <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2.5rem)] max-w-100 -translate-1/2 flex-col gap-5 rounded-[1.25rem] bg-popover p-6 text-popover-foreground shadow-2xl duration-150 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0">
                    <div className="flex flex-col gap-2">
                        <AlertDialog.Title className="font-heading text-lg font-semibold">
                            {title}
                        </AlertDialog.Title>
                        <AlertDialog.Description className="wrap-anywhere text-neutral-600">
                            {detail}
                        </AlertDialog.Description>
                    </div>
                    {problem && (
                        <Alert variant="destructive">
                            <CircleAlert aria-hidden />
                            <AlertTitle>{problem.title}</AlertTitle>
                            <AlertDescription>{problem.detail}</AlertDescription>
                        </Alert>
                    )}
                    <div className="flex gap-3">
                        <AlertDialog.Close
                            render={<Button variant="outline" size="xl" className="flex-1" />}
                        >
                            {t('form.cancel')}
                        </AlertDialog.Close>
                        <Button
                            size="xl"
                            className="flex-1 bg-destructive text-white hover:bg-destructive/90"
                            disabled={isDeleting}
                            onClick={onConfirm}
                        >
                            {isDeleting ? t('form.deleting') : t('form.delete')}
                        </Button>
                    </div>
                </AlertDialog.Popup>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    );
}
