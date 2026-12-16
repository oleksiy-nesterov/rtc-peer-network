import { ReactNode } from 'react';
import { cn } from '@/shadcn/lib/utils';
import { Separator } from '@/shadcn/ui/separator';

type HeaderProps = {
  title: string;
  subtitle?: string;
  before?: ReactNode | ReactNode[];
  children?: ReactNode | ReactNode[];
  stackOnMobile?: boolean;
};

export const Header = (props: HeaderProps) => {
  const { title, subtitle, before, children, stackOnMobile = false } = props;

  return (
    <>
      <div
        className={cn(
          'flex items-center justify-between p-2',
          stackOnMobile && 'flex-col items-stretch gap-2 p-3 sm:flex-row sm:items-center sm:p-2',
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {before}
          <div>
            <h3 className="font-semibold leading-none">{title}</h3>
            {subtitle}
          </div>
        </div>

        <div className="flex items-center gap-2">{children}</div>
      </div>
      <Separator />
    </>
  );
};
