import { useRtcNetwork, withRtcNetworkProvider } from '@rtc/rtcNetworkProvider';
import { UserRoundIcon } from 'lucide-react';
import React from 'react';
import { Connections } from './Connections';
import { Header } from '../../../components/Header';

export const Network = withRtcNetworkProvider(() => {
  const { network } = useRtcNetwork();

  return (
    <div className="flex flex-1 flex-col">
      <Header before={<UserRoundIcon size={32} />} title="User" subtitle={network.id} />
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex p-2 gap-2">
          <Connections />
        </div>
        <div></div>
      </div>
    </div>
  );
});
