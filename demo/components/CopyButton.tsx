import { CheckIcon, CopyIcon } from 'lucide-react';
import { HTMLAttributes, RefObject, useCallback, useRef, useState } from 'react';
import { copyText } from '../utils/clipboard';
import { cn } from '@/shadcn/lib/utils';
import { Button } from '@/shadcn/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shadcn/ui/tooltip';

type CopyButtonProps = {
  tooltip?: string;
  value?: string;
  onClick?: (value: string) => void;
  copyTargetRef?: RefObject<HTMLElement | null>;
  onCopyError?: () => void;
  buttonLabel?: string;
  className?: HTMLAttributes<HTMLButtonElement>['className'];
};

export const CopyButton = (props: CopyButtonProps) => {
  const {
    tooltip = '',
    value = '',
    buttonLabel,
    onClick,
    copyTargetRef,
    onCopyError,
    className,
  } = props;
  const [isCopy, setIsCopy] = useState(false);
  const interval = useRef<ReturnType<typeof setTimeout>>(undefined);

  const click = useCallback(async () => {
    const copied = await copyText(value, copyTargetRef?.current);
    if (!copied) {
      onCopyError?.();
      return;
    }

    setIsCopy(true);
    clearTimeout(interval.current);
    interval.current = setTimeout(() => setIsCopy(false), 2000);
    onClick?.(value);
  }, [onClick, onCopyError, copyTargetRef, value]);

  const content = buttonLabel ? (
    <Button className={className} type="button" disabled={!value} onClick={click}>
      {buttonLabel}
    </Button>
  ) : (
    <Button tabIndex={-1} variant="ghost" className={cn('rounded-full', className)} onClick={click}>
      {isCopy ? <CheckIcon /> : <CopyIcon />}
    </Button>
  );

  return tooltip ? (
    <Tooltip>
      <TooltipTrigger asChild>{content}</TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  ) : (
    content
  );
};
