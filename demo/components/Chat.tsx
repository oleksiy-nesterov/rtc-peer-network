import { HTMLAttributes, ReactNode, useEffect, useRef } from 'react';
import { ChatItem } from './ChatItem';
import { cn } from '@/shadcn/lib/utils';
import { ScrollArea, ScrollBar } from '@/shadcn/ui/scroll-area';

type ChatItem = {
  date: Date;
  data: string | File;
  sender?: string;
};

export type ChatProps = {
  items: Array<ChatItem>;
  owner?: string;
  className?: HTMLAttributes<HTMLDivElement>['className'];
  children?: ReactNode;
};

export const Chat = ({ owner, items, className, children }: ChatProps) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, [items, items.length]);

  return (
    <div className={cn('flex flex-col gap-2 p-2', className)}>
      <ScrollArea type="always" className="min-h-0 min-w-0 flex-1">
        <div className="flex flex-col gap-3 p-2 sm:gap-5 sm:p-5">
          {items.map((item, index) => {
            const { date, data, sender } = item;
            return (
              <ChatItem
                date={date}
                data={data}
                userName={sender}
                align={sender === owner ? 'right' : 'left'}
              />
            );
          })}
        </div>
        <ScrollBar orientation="vertical" />
        <div ref={endRef} />
      </ScrollArea>
      {children}
    </div>
  );
};
