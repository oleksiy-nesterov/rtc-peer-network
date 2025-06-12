import { useRtcNetworkMessageHistory } from '@rtc/rtcNetworkProvider';
import { HTMLAttributes, ReactNode, useMemo } from 'react';
import { Chat } from '../../../components/Chat';

type ConnectionChatProps = {
  connectionId: string;
  senderId: string;
  className?: HTMLAttributes<HTMLDivElement>['className'];
  children?: ReactNode;
};

export const ConnectionChat = ({
  connectionId,
  className,
  senderId,
  children,
}: ConnectionChatProps) => {
  const messageHistory = useRtcNetworkMessageHistory(connectionId);

  const items = useMemo(
    () =>
      messageHistory.map((event) => {
        const data =
          typeof event.message?.data === 'string' || event.message?.data instanceof File
            ? event.message.data
            : '';
        return {
          data,
          date: event.eventDate,
          sender: event.message?.from,
        };
      }),
    [messageHistory],
  );

  return (
    <Chat items={items} owner={senderId} className={className}>
      {children}
    </Chat>
  );
};
