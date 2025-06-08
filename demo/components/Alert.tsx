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
  children?: React.ReactNode;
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
      <AlertDialogContent className="max-w-sm">
        <AlertDialogHeader>
          {title ? <AlertDialogTitle>{title}</AlertDialogTitle> : null}
          {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
          {children ? <div>{children}</div> : null}
        </AlertDialogHeader>
        <AlertDialogFooter className="select-none">
          <AlertDialogCancel onClick={close}>Close</AlertDialogCancel>
          {onAction ? (
            <AlertDialogAction onClick={apply}>{actionLabel || 'Apply'}</AlertDialogAction>
          ) : null}
          {actionElement ? <AlertDialogAction asChild>{actionElement}</AlertDialogAction> : null}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
