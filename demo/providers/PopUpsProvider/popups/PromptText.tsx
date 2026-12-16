import { ChangeEvent, useCallback } from 'react';
import { Prompt, PromptProps } from './Prompt';
import { cn } from '@/shadcn/lib/utils';
import { Label } from '@/shadcn/ui/label';
import { Textarea } from '@/shadcn/ui/textarea';

export type PromptTextProps = Omit<PromptProps, 'render'> & {
  label?: string;
  placeholder?: string;
  breakMode?: 'break-all' | 'wrap-break-word' | 'wrap-anywhere' | 'normal';
};

export const PromptText = (props: PromptTextProps) => {
  const { label, placeholder, breakMode, ...restProps } = props;

  const render = useCallback(
    (value: string | undefined, onChange: (value: string | undefined) => void) => (
      <>
        {label ? <Label>{label}</Label> : null}
        <Textarea
          value={value}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
          placeholder={placeholder ? `${placeholder}...` : ''}
          className={cn('resize-y field-sizing-fixed w-full', breakMode)}
          rows={8}
        />
      </>
    ),
    [breakMode, label, placeholder],
  );

  return <Prompt {...restProps} render={render} />;
};
