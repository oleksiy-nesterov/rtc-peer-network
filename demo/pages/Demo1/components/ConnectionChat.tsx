import { RtcNetworkEventType } from '@rtc/rtcEventListener';
import { useRtcNetworkMessageHistory } from '@rtc/rtcNetworkProvider';
import { HTMLAttributes, ReactNode, useEffect, useRef } from 'react';
import { BlobImage } from '../../../components/BlobImage';
import { cn } from '@/shadcn/lib/utils';
import { ScrollArea, ScrollBar } from '@/shadcn/ui/scroll-area';

const dateOptions: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
};

type ConnectionChatProps = {
  id: string;
  className?: HTMLAttributes<HTMLDivElement>['className'];
  children?: ReactNode;
};

export const ConnectionChat = ({ id, className, children }: ConnectionChatProps) => {
  const messageHistory = useRtcNetworkMessageHistory(id);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, [messageHistory]);

  return (
    <div className={cn('flex flex-col p-2 gap-2', className)}>
      <ScrollArea type="always" className="flex flex-1 overflow-y-scroll pr-3">
        <div className="flex flex-col gap-2">
          {messageHistory.map((event) => (
            <code
              key={`${event.eventDate}-${event.type}-${id}`}
              className={cn(
                'inline-block break-words text-sm p-2 rounded-sm bg-[var(--color-sidebar-border)]',
                event.type === RtcNetworkEventType.SENT_DATA ? 'self-end' : 'self-start',
              )}
            >
              <b>{event.type === RtcNetworkEventType.SENT_DATA ? 'You' : event.message?.from}</b>{' '}
              {event.eventDate.toLocaleString('de-DE', dateOptions)}
              <br />
              {event.message?.data instanceof File ? (
                <BlobImage file={event.message?.data} width="150" />
              ) : (
                JSON.stringify(event.message?.data)
              )}
            </code>
          ))}
        </div>
        <div ref={endRef} />
        <ScrollBar orientation="vertical" />
      </ScrollArea>
      {children}
    </div>
  );
};
