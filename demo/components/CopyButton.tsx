import { CheckIcon, CopyIcon } from 'lucide-react';
import { HTMLAttributes, RefObject, useCallback, useRef, useState } from 'react';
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

const selectCopyTarget = (target: HTMLElement): string | undefined => {
  target.focus({ preventScroll: true });

  if (
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLInputElement && target.selectionStart !== null)
  ) {
    target.select();
    target.setSelectionRange(0, target.value.length);
    return target.value;
  }

  const selection = target.ownerDocument.getSelection();
  if (!selection) return;

  const activeElement = target.ownerDocument.activeElement;
  if (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement) {
    activeElement.blur();
  }

  const range = target.ownerDocument.createRange();
  range.selectNodeContents(target);
  selection.removeAllRanges();
  selection.addRange(range);
  return selection.toString();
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
    let copied = false;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch {}

    const copyTarget = copyTargetRef?.current;
    if (!copied && copyTarget) {
      try {
        if (selectCopyTarget(copyTarget) === value) {
          copied = copyTarget.ownerDocument.execCommand('copy');
        }
      } catch {}
    }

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
