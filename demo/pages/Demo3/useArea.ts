import {
  RtcConnectionEventType,
  RtcNetworkConnectionEvent,
  RtcNetworkEventType,
} from '@rtc/rtcEventListener';
import { useRtcNetwork } from '@rtc/rtcNetworkProvider';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { AreaItem, Position } from './components/Area';

const coordinate = z.number().min(0).max(100);
const stateSchema = z.object({ id: z.string(), x: coordinate, y: coordinate, color: z.string() });
const statesSchema = stateSchema.array();

const createItem = (id: string): AreaItem => ({
  id,
  x: 5 + Math.random() * 90,
  y: 5 + Math.random() * 90,
  color: `hsl(${Math.floor(Math.random() * 360)}, 80%, 55%)`,
});

export const useArea = (role?: 'server' | 'client') => {
  const { network } = useRtcNetwork();
  const [items, setItems] = useState<AreaItem[]>([]);

  useEffect(() => {
    if (!role) return;
    // Keep consecutive network events independent of React's render schedule.
    let current: AreaItem[] = [];
    const publish = (next: AreaItem[]) => {
      current = next;
      setItems(next);
      network.sendMessageToRecipients({ data: next }, network.recipients);
    };

    const syncItemsWithConnections = () => {
      if (role === 'client') {
        if (!network.isLive) setItems([]);
        return;
      }
      const ids = network.connections.flatMap((c) =>
        c.isLive && c.recipientId ? [c.recipientId] : [],
      );
      if (ids.length === current.length && ids.every((id, i) => current[i].id === id)) return;
      publish(ids.map((id) => current.find((item) => item.id === id) ?? createItem(id)));
    };

    const receive = ({ detail }: RtcNetworkConnectionEvent) => {
      const data = detail.message?.data;
      if (role === 'client') {
        const result = statesSchema.safeParse(data);
        if (result.success) setItems(result.data);
        return;
      }
      const result = stateSchema.safeParse(data);
      if (!result.success) return;
      const { x, y } = result.data;
      // Only the connection identifies the moving client.
      publish(current.map((item) => (item.id === detail.recipientId ? { ...item, x, y } : item)));
    };

    network.on(RtcConnectionEventType.CONNECTION_CHANGED, syncItemsWithConnections);
    network.on(RtcConnectionEventType.CONNECTION_DESTROYED, syncItemsWithConnections);
    network.on(RtcNetworkEventType.RECEIVED_DATA, receive);
    return () => {
      network.off(RtcConnectionEventType.CONNECTION_CHANGED, syncItemsWithConnections);
      network.off(RtcConnectionEventType.CONNECTION_DESTROYED, syncItemsWithConnections);
      network.off(RtcNetworkEventType.RECEIVED_DATA, receive);
    };
  }, [network, role]);

  const self = items.find((item) => item.id === network.id);
  const requestMove = (position: Position) => {
    const server = network.connections.find((c) => c.isLive);
    if (!self) return;
    const state = { ...self, ...position };
    if (!server || !network.sendMessage({ data: state }, server).ok)
      toast.error('Could not send position.');
  };

  return { items, self, onMove: role === 'client' && self ? requestMove : undefined };
};
