import { ReactNode, useCallback } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shadcn/ui/alert-dialog';

export type AlertProps = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionElement?: ReactNode;
  children?: ReactNode;
};

export const Alert = (props: AlertProps) => {
  const {
    isOpen,
    onOpenChange,
    title,
    description,
    actionLabel,
    onAction,
    actionElement,
    children,
  } = props;

  const close = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const apply = useCallback(() => {
    if (onAction) {
      onAction();
    }
    close();
  }, [close, onAction]);

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto p-4 sm:max-w-sm sm:p-6">
        <AlertDialogHeader>
          {title ? <AlertDialogTitle>{title}</AlertDialogTitle> : null}
          {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
          {children ? <div>{children}</div> : null}
        </AlertDialogHeader>
        <AlertDialogFooter className="select-none">
          <AlertDialogCancel className="min-h-11 sm:min-h-9" onClick={close}>
            Close
          </AlertDialogCancel>
          {onAction ? (
            <AlertDialogAction className="min-h-11 sm:min-h-9" onClick={apply}>
              {actionLabel || 'Apply'}
            </AlertDialogAction>
          ) : null}
          {actionElement}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
