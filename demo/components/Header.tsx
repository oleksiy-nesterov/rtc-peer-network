import { ReactNode } from 'react';
import { Separator } from '@/shadcn/ui/separator';

type HeaderProps = {
  title: string;
  subtitle?: string;
  before?: ReactNode | ReactNode[];
  children?: ReactNode | ReactNode[];
};

export const Header = (props: HeaderProps) => {
  const { title, subtitle, before, children } = props;

  return (
    <>
      <div className="flex justify-between items-center p-2">
        <div className="flex items-center gap-1.5">
          {before}
          <div>
            <h3 className="font-semibold leading-none">{title}</h3>
            {subtitle}
          </div>
        </div>

        <div className="flex items-center gap-1.5">{children}</div>
      </div>
      <Separator />
    </>
  );
};
