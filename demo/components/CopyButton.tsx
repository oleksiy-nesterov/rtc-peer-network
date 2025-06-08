import { CheckIcon, CopyIcon } from 'lucide-react';
import { HTMLAttributes, useCallback, useMemo, useRef, useState } from 'react';
import { cn } from '@/shadcn/lib/utils';
import { Button } from '@/shadcn/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shadcn/ui/tooltip';

type CopyButtonProps = {
  tooltip?: string;
  value?: string;
  onClick?: (value: string) => void;
  buttonLabel?: string;
  className?: HTMLAttributes<HTMLButtonElement>['className'];
};

export const CopyButton = (props: CopyButtonProps) => {
  const { tooltip = '', value = '', buttonLabel, onClick, className } = props;
  const [isCopy, setIsCopy] = useState(false);
  const interval = useRef<ReturnType<typeof setTimeout>>(undefined);

  const click = useCallback(async () => {
    setIsCopy(true);
    clearTimeout(interval.current);
    interval.current = setTimeout(() => setIsCopy(false), 2000);
    try {
      await navigator.clipboard.writeText(value);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
    onClick?.(value);
  }, [onClick, value]);

  const content = useMemo(() => {
    return buttonLabel ? (
      <Button className={className} onClick={click}>
        Copy
      </Button>
    ) : (
      <Button
        tabIndex={-1}
        variant="ghost"
        className={cn('rounded-full', className)}
        onClick={click}
      >
        {isCopy ? <CheckIcon /> : <CopyIcon />}
      </Button>
    );
  }, [className, click, isCopy, buttonLabel]);

  return tooltip ? (
    <Tooltip>
      <TooltipTrigger asChild>{content}</TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  ) : (
    content
  );
};
