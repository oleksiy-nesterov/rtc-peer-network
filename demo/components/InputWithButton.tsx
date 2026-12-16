import { zodResolver } from '@hookform/resolvers/zod';
import { HTMLAttributes, ReactNode, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { cn } from '@/shadcn/lib/utils';
import { Button } from '@/shadcn/ui/button';
import { Form, FormControl, FormField, FormItem } from '@/shadcn/ui/form';
import { Input } from '@/shadcn/ui/input';

type InputWithButtonProps = {
  value?: string;
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
  buttonLabel?: string;
  autoClear?: boolean;
  icon?: ReactNode;
  onSubmit: (value: string) => void;
  className?: HTMLAttributes<HTMLDivElement>['className'];
  children?: ReactNode;
};

export const InputWithButton = (props: InputWithButtonProps) => {
  const {
    value,
    placeholder,
    buttonLabel = 'Ok',
    minLength = 3,
    maxLength = 200,
    autoClear = true,
    icon,
    onSubmit,
    className,
    children,
  } = props;

  const scheme = useMemo(
    () =>
      z.object({
        text: z
          .string()
          .min(minLength, {
            message:
              minLength === 1
                ? 'Enter a message.'
                : `Text must be at least ${minLength} characters.`,
          })
          .max(maxLength, {
            message: `Text must not be longer than ${maxLength} characters.`,
          }),
      }),
    [minLength, maxLength],
  );

  const form = useForm<z.infer<typeof scheme>>({
    resolver: zodResolver(scheme),
    defaultValues: {
      text: value || '',
    },
  });

  const handleSubmit = useCallback(
    (data: z.infer<typeof scheme>) => {
      onSubmit?.(data.text);
      if (autoClear) {
        form.setValue('text', '');
      }
    },
    [autoClear, form, onSubmit],
  );

  const handleInvalid = useCallback((errors: { text?: { message?: string } }) => {
    const firstError = errors.text?.message;
    if (firstError) toast.error(firstError);
  }, []);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit, handleInvalid)}
        className={cn('flex w-full items-center gap-2', className)}
      >
        <FormField
          control={form.control}
          name="text"
          render={({ field }) => (
            <FormItem className="relative flex min-w-0 flex-1 items-center">
              <FormControl>
                <Input
                  placeholder={placeholder}
                  maxLength={maxLength}
                  {...field}
                  className={`min-h-11 flex-1 sm:min-h-9 ${icon ? 'pl-8 sm:pl-10' : ''}`}
                />
              </FormControl>
              <div className="absolute left-2 text-xs transform-[scale(0.7)] pointer-events-none select-none text-muted-foreground">
                {icon}
              </div>
            </FormItem>
          )}
        />
        <Button className="min-h-11 px-3 sm:min-h-9 sm:px-4" variant="secondary">
          {buttonLabel}
        </Button>
        {children}
      </form>
    </Form>
  );
};
