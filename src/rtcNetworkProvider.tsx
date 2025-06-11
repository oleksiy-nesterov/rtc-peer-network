import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import {
  RtcConnectionEventType,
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
  children: ReactNode | ReactNode[];
};

export const RtcNetworkProvider = ({ children, config }: RtcNetworkProviderProps) => {
  const [network, setNetwork] = useState(() => new RtcNetwork(config));
  const [context, setContext] = useState<RtcNetworkContextType>({ network });

  useEffect(() => {
    const update = () => setContext({ network });
    const destroy = () => {
      const newNetwork = new RtcNetwork(config);
      setNetwork(newNetwork);
      setContext({ network: newNetwork });
    };

    network.on(RtcNetworkEventType.DESTROY, destroy);

    [
      RtcConnectionEventType.CONNECTION_CHANGED,
      RtcConnectionEventType.CONNECTION_DESTROYED,
    ].forEach((event) => network.on(event, update));

    return () => {
      network.destroy();
    };
  }, [network, config]);

  return <RtcNetworkContext.Provider value={context}>{children}</RtcNetworkContext.Provider>;
};

export const useRtcNetwork = () => {
  const ctx = useContext(RtcNetworkContext);
  if (!ctx) throw new Error('useRtcNetwork must be used within RTCPeerNetworkProvider');
  return ctx;
};

export const useRtcNetworkMessageHistory = (connectionId?: string, historyLength: number = 10) => {
  const { network } = useRtcNetwork();
  const [eventHistory, setEventHistory] = useState<RtcNetworkConnectionEventDetail[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const omMessage = (event: RtcNetworkConnectionEvent) => {
      if (!event.detail || (connectionId && connectionId !== event.detail.connectionId)) return;
      setEventHistory((prev) => {
        return [...prev.slice(-historyLength + 1), event.detail];
      });
    };

    [RtcNetworkEventType.RECEIVED_DATA, RtcNetworkEventType.SENT_DATA].forEach((event) =>
      network.on(event, omMessage, { signal: controller.signal }),
    );

    return () => {
      controller.abort();
    };
  }, [connectionId, historyLength, network]);

  return eventHistory;
};

export const withRtcNetworkProvider = <P extends object>(Component: React.ComponentType<P>) => {
  return (props: P) => {
    return (
      <RtcNetworkProvider>
        <Component {...props} />
      </RtcNetworkProvider>
    );
  };
};
