import { RtcNetworkConnectionEvent, RtcNetworkEventType } from '@rtc/rtcEventListener';
import { useRtcNetwork } from '@rtc/rtcNetworkProvider';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Chat, ChatProps } from '../../../components/Chat';
import { ImageButton } from '../../../components/ImageButton';
import { InputWithButton } from '../../../components/InputWithButton';

export const GroupChat = () => {
  const { network } = useRtcNetwork();
  const [items, setItems] = useState<ChatProps['items']>([]);

  useEffect(() => {
    const receive = ({ detail }: RtcNetworkConnectionEvent) => {
      const data = detail.message?.data;
      if (typeof data !== 'string' && !(data instanceof File)) return;
      const item = { data, date: detail.eventDate, sender: detail.recipientId };
      setItems((prev) => [...prev, item]);
    };
    network.on(RtcNetworkEventType.RECEIVED_DATA, receive);
    return () => network.off(RtcNetworkEventType.RECEIVED_DATA, receive);
  }, [network]);

  const broadcast = async (data: string | File) => {
    const date = new Date();
    const results = await Promise.all(
      network.connections
        .filter((connection) => connection.isLive)
        .map((connection) =>
          typeof data === 'string'
            ? network.sendMessage(data, connection)
            : network.sendFile(data, connection),
        ),
    );
    if (results.some((result) => result.ok)) {
      setItems((prev) => [...prev, { data, date, sender: network.id }]);
    }
    if (!results.length || results.some((result) => !result.ok)) {
      toast.error('Could not send to everyone.');
    }
  };

  return (
    <Chat items={items} owner={network.id} className="min-h-0 flex-1">
      <InputWithButton
        minLength={1}
        placeholder="Message everyone…"
        buttonLabel="Send"
        onSubmit={broadcast}
      >
        <ImageButton onImage={broadcast} />
      </InputWithButton>
    </Chat>
  );
};
