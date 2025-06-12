import { HTMLAttributes } from 'react';
import { undefined } from 'zod';
import { BlobImage } from './BlobImage';
import { cn } from '@/shadcn/lib/utils';

const dateOptions: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
};

type ChatItemProps = {
  date: Date;
  data: string | File;
  userName?: string;
  align?: 'left' | 'right' | 'full';
  className?: HTMLAttributes<HTMLDivElement>['className'];
};

export const ChatItem = ({ date, data, userName, align = 'left', className }: ChatItemProps) => {
  return (
    <div
      className={cn(
        'inline-block rounded-[1em] border-2 border-current p-3',
        align === 'full'
          ? undefined
          : align === 'right'
            ? 'self-end rounded-br-[0] ml-16'
            : 'self-start rounded-bl-[0] mr-16',
        className,
      )}
    >
      {userName ? <div className="text-(--muted-foreground)">{userName}</div> : null}
      {data instanceof File ? <BlobImage file={data} width="150" /> : data}
      <div className="text-[0.6em] text-(--muted-foreground) text-right">
        {date.toLocaleString('en-US', dateOptions)}
      </div>
    </div>
  );
};
