import { ReactNode } from 'react';
import { Separator } from '@/shadcn/ui/separator';

type FooterProps = {
  children?: ReactNode;
};

export const Footer = (props: FooterProps) => {
  const { children } = props;

  return (
    <>
      <Separator />
      <div className="p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">{children}</div>
    </>
  );
};
