import { ReactNode } from 'react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shadcn/ui/alert-dialog';
import { Button } from '@/shadcn/ui/button';

export type AlertProps = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
  title?: ReactNode;
  description?: string;
  buttons?: Array<{ label: string; onClick: () => void }>;
  children?: ReactNode;
};

export const Alert = (props: AlertProps) => {
  const { isOpen, onOpenChange, title, description, buttons, children } = props;

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto p-4 sm:max-w-sm sm:p-6">
        <AlertDialogHeader>
          {title ? <AlertDialogTitle>{title}</AlertDialogTitle> : null}
          {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
          {children ? <div>{children}</div> : null}
        </AlertDialogHeader>
        <AlertDialogFooter className="select-none sm:flex-wrap">
          <AlertDialogCancel className="min-h-11 only:self-end sm:min-h-9">Close</AlertDialogCancel>
          {buttons?.map(({ label, onClick }) => (
            <Button key={label} type="button" className="min-h-11 sm:min-h-9" onClick={onClick}>
              {label}
            </Button>
          ))}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
