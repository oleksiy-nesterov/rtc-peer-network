import React, { createContext, useContext, useEffect, useState } from 'react';

import { RTCPeerNetwork } from './rtcPeerNetwork';
import {
  RTCPeerNetworkConfig,
  RTCPeerNetworkConnectionEvent,
  RTCPeerNetworkConnectionEventDetail,
  RTCPeerNetworkEventType,
} from './rtcPeerNetwork.types';

type RTCPeerNetworkContextType = {
  network: RTCPeerNetwork;
};

const RTCPeerNetworkContext = createContext<RTCPeerNetworkContextType | undefined>(undefined);

type RTCPeerNetworkProviderProps = {
  config?: RTCPeerNetworkConfig;
  children: React.ReactNode;
};

export const RTCPeerNetworkProvider = ({ children, config }: RTCPeerNetworkProviderProps) => {
  const [network] = useState(() => new RTCPeerNetwork(config));
  const [context, setContext] = useState<RTCPeerNetworkContextType>({ network });

  useEffect(() => {
    const update = () => setContext({ network });

    const events = [
      RTCPeerNetworkEventType.CONNECTION_CREATED,
      RTCPeerNetworkEventType.CONNECTION_CHANGED,
      RTCPeerNetworkEventType.CONNECTION_CLOSED,
      RTCPeerNetworkEventType.CHANNEL_OPENED,
      RTCPeerNetworkEventType.CHANNEL_CLOSED,
    ];

    events.forEach((event) => network.addEventListener(event, update));
    return () => {
      events.forEach((event) => network.removeEventListener(event, update));
    };
  }, [network, config]);

  return (
    <RTCPeerNetworkContext.Provider value={context}>{children}</RTCPeerNetworkContext.Provider>
  );
};

export const useRTCPeerNetwork = () => {
  const ctx = useContext(RTCPeerNetworkContext);
  if (!ctx) throw new Error('useRTCPeerNetwork must be used within RTCPeerNetworkProvider');
  return ctx;
};

export const useRTCPeerNetworkMessageHistory = (
  connectionId?: string,
  historyLength: number = 5,
) => {
  const { network } = useRTCPeerNetwork();
  const [eventHistory, setEventHistory] = useState<RTCPeerNetworkConnectionEventDetail[]>([]);

  useEffect(() => {
    const omMessage = (event: RTCPeerNetworkConnectionEvent) => {
      if (!event.detail) {
        return;
      }
      if (connectionId && connectionId !== event.detail.connectionId) {
        return;
      }
      setEventHistory((prev) => {
        return [...prev.slice(-historyLength + 1), event.detail];
      });
    };

    network.addEventListener(RTCPeerNetworkEventType.CONNECTION_MESSAGE, omMessage);
    return () => {
      network.removeEventListener(RTCPeerNetworkEventType.CONNECTION_MESSAGE, omMessage);
    };
  }, [connectionId, historyLength, network]);

  return eventHistory;
};
