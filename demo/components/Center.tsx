import { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shadcn/lib/utils';

type CenterProps = {
  isFullSize?: boolean;
  isColumn?: boolean;
  className?: HTMLAttributes<SVGAElement>['className'];
  children?: ReactNode;
};

export const Center = ({ isFullSize, isColumn, className, children }: CenterProps) => {
  return (
    <div
      className={cn(
        'flex items-center justify-center',
        isFullSize ? 'h-dvh w-dvw' : undefined,
        className,
      )}
    >
      <div className={cn('flex items-center justify-center', isColumn ? 'flex-col' : 'flex-row')}>
        {children}
      </div>
    </div>
  );
};
