import * as React from 'react';
import { HTMLAttributes } from 'react';
import { cn } from '@/shadcn/lib/utils';

type SpinnerProps = {
  size?: number;
  className?: HTMLAttributes<SVGAElement>['className'];
};

export const Spinner = ({ size = 24, className }: SpinnerProps) => {
  return (
    <svg
      className={cn('animate-spin text-primary', className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Loading"
    >
      <path d="M5 22h14" />
      <path d="M5 2h14" />
      <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
      <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
    </svg>
  );
};
