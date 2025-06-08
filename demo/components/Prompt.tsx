import { ReactNode, useCallback, useState } from 'react';
import { Button } from '@/shadcn/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shadcn/ui/dialog';

export type PromptProps<T = string> = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
  title?: string;
  description?: string;
  applyLabel?: string;
  onApply?: (value: T | undefined) => void;
  applyElement?: ReactNode;
  render?: (value: T | undefined, onChange: (value: T | undefined) => void) => React.ReactNode;
};

export const Prompt = <T = string,>(props: PromptProps<T>) => {
  const {
    isOpen,
    onOpenChange,
    title,
    description,
    render,
    onApply,
    applyLabel = 'Apply',
    applyElement,
  } = props;
  const [currentValue, setCurrentValue] = useState<T | undefined>();

  const close = useCallback(() => {
    setCurrentValue(undefined);
    onOpenChange(false);
  }, [onOpenChange]);

  const apply = useCallback(() => {
    onApply?.(currentValue);
    close();
  }, [close, currentValue, onApply]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          {title ? <DialogTitle>{title}</DialogTitle> : null}
          {description ? <DialogDescription>{description}</DialogDescription> : null}
          {render ? <div>{render(currentValue, setCurrentValue)}</div> : null}
        </DialogHeader>
        <DialogFooter className="select-none">
          <DialogClose asChild>
            <Button onClick={close} variant="outline">
              Cansel
            </Button>
          </DialogClose>
          {onApply ? (
            <DialogClose asChild>
              <Button onClick={apply} disabled={!currentValue}>
                {applyLabel}
              </Button>
            </DialogClose>
          ) : null}
          {applyElement ? <DialogClose asChild>{applyElement}</DialogClose> : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
