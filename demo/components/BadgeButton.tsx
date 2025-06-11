import { TooltipContentProps } from '@radix-ui/react-tooltip';
import React, { HTMLAttributes, useMemo } from 'react';
import { cn } from '@/shadcn/lib/utils';
import { Badge } from '@/shadcn/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shadcn/ui/tooltip';

export type BadgeButtonProps = {
  tooltip?: string;
  toolTipPosition?: TooltipContentProps['side'];
  rotateAngle?: number;
  onClick: () => void;
  className?: HTMLAttributes<HTMLDivElement>['className'];
  children?: React.ReactNode;
};

export const BadgeButton = ({
  tooltip,
  toolTipPosition,
  rotateAngle,
  onClick,
  className,
  children,
}: BadgeButtonProps) => {
  const button = useMemo(() => {
    return (
      <Badge
        onClick={onClick}
        className={cn(
          'size-5 rounded-full p-0 cursor-pointer hover:bg-(--color-muted-foreground) active:scale-90',
          className,
        )}
        style={{
          transform: `rotate(${rotateAngle}deg)`,
        }}
      >
        {children}
      </Badge>
    );
  }, [children, className, onClick, rotateAngle]);

  return tooltip ? (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side={toolTipPosition}>{tooltip}</TooltipContent>
    </Tooltip>
  ) : (
    button
  );
};
