import React, { createContext, useContext, useEffect, useState } from 'react';

import { RTCPeerNetwork } from './rtcPeerNetwork';
import { RTCPeerNetworkConfig, RTCPeerNetworkEventType } from './rtcPeerNetwork.types';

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
      RTCPeerNetworkEventType.CONNECTION_REMOVED,
      RTCPeerNetworkEventType.CHANNEL_OPENED,
      RTCPeerNetworkEventType.CHANNEL_CLOSED,
    ];

    events.forEach((event) => network.addEventListener(event, update));
    return () => {
      events.forEach((event) => network.removeEventListener(event, update));
    };
  }, [network]);

  return (
    <RTCPeerNetworkContext.Provider value={context}>{children}</RTCPeerNetworkContext.Provider>
  );
};

export const useRTCPeerNetwork = () => {
  const ctx = useContext(RTCPeerNetworkContext);
  if (!ctx) throw new Error('useRTCPeerNetwork must be used within RTCPeerNetworkProvider');
  return ctx;
};
