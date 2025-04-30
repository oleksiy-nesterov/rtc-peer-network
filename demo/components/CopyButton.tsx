import { CheckIcon, CopyIcon } from '@radix-ui/react-icons';
import { IconButton, IconButtonProps, Tooltip } from '@radix-ui/themes';
import { useCallback, useRef, useState } from 'react';

type CopyButtonProps = Omit<IconButtonProps, 'onClick'> & {
  tooltip?: string;
  value?: string;
  onClick?: (value: string) => void;
};

export const CopyButton = (props: CopyButtonProps) => {
  const { tooltip = '', value = '', onClick, ...restProps } = props;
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

  const icon = (
    <IconButton tabIndex={-1} variant="ghost" radius="full" {...restProps} onClick={click}>
      {isCopy ? <CheckIcon color="#46A758" /> : <CopyIcon />}
    </IconButton>
  );

  return tooltip ? <Tooltip content={tooltip}>{icon}</Tooltip> : icon;
};
