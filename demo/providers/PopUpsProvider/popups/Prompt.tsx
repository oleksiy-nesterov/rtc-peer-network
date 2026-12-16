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
  render?: (value: T | undefined, onChange: (value: T | undefined) => void) => ReactNode;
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

  const changeOpen = useCallback(
    (open: boolean) => {
      if (!open) setCurrentValue(undefined);
      onOpenChange(open);
    },
    [onOpenChange],
  );

  const apply = useCallback(() => {
    onApply?.(currentValue);
    changeOpen(false);
  }, [changeOpen, currentValue, onApply]);

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto p-4 sm:max-w-sm sm:p-6">
        <DialogHeader>
          {title ? <DialogTitle>{title}</DialogTitle> : null}
          {description ? <DialogDescription>{description}</DialogDescription> : null}
          {render ? <div>{render(currentValue, setCurrentValue)}</div> : null}
        </DialogHeader>
        <DialogFooter className="select-none">
          <DialogClose asChild>
            <Button className="min-h-11 sm:min-h-9" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          {onApply ? (
            <DialogClose asChild>
              <Button className="min-h-11 sm:min-h-9" onClick={apply} disabled={!currentValue}>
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
