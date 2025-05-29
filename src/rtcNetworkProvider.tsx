import React, { createContext, useContext, useEffect, useState } from 'react';

import {
  RtcNetworkConnectionEvent,
  RtcNetworkConnectionEventDetail,
  RtcNetworkEventType,
} from './rtcEventListener';
import { RtcNetwork } from './rtcNetwork';
import { RtcNetworkConfig } from './rtcNetwork.types';

type RtcNetworkContextType = {
  network: RtcNetwork;
};

const RtcNetworkContext = createContext<RtcNetworkContextType | undefined>(undefined);

type RtcNetworkProviderProps = {
  config?: RtcNetworkConfig;
  children: React.ReactNode;
};

export const RtcNetworkProvider = ({ children, config }: RtcNetworkProviderProps) => {
  const [network, eetNetwork] = useState(() => new RtcNetwork(config));
  const [context, setContext] = useState<RtcNetworkContextType>({ network });

  useEffect(() => {
    const update = () => setContext({ network });

    [
      RtcNetworkEventType.CONNECTION_CREATED,
      RtcNetworkEventType.CONNECTION_CHANGED,
      RtcNetworkEventType.CONNECTION_CLOSED,
      RtcNetworkEventType.CHANNEL_OPENED,
      RtcNetworkEventType.CHANNEL_CLOSED,
    ].forEach((event) => network.on(event, update));

    if (network.isDestroyed) {
      eetNetwork(new RtcNetwork(config));
    }

    return () => {
      network.destroy();
    };
  }, [network, config]);

  useEffect(() => {
    if (network.isDestroyed) {
      eetNetwork(new RtcNetwork(config));
    }
  }, [network.isDestroyed, config]);

  return <RtcNetworkContext.Provider value={context}>{children}</RtcNetworkContext.Provider>;
};

export const useRtcNetwork = () => {
  const ctx = useContext(RtcNetworkContext);
  if (!ctx) throw new Error('useRtcNetwork must be used within RTCPeerNetworkProvider');
  return ctx;
};

export const useRtcNetworkMessageHistory = (connectionId?: string, historyLength: number = 5) => {
  const { network } = useRtcNetwork();
  const [eventHistory, setEventHistory] = useState<RtcNetworkConnectionEventDetail[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const omMessage = (event: RtcNetworkConnectionEvent) => {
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

    [RtcNetworkEventType.CONNECTION_MESSAGE_WITH_DATA].forEach((event) =>
      network.on(event, omMessage, { signal: controller.signal }),
    );

    return () => {
      controller.abort();
    };
  }, [connectionId, historyLength, network]);

  return eventHistory;
};
