import RtcConnection from '@rtc/rtcConnection';
import { EarIcon, QrCodeIcon, UserRoundIcon, XIcon } from 'lucide-react';
import React from 'react';
import { CircleItem } from '../../../components/CircleItem';

type ConnectionsProps = {
  connections: RtcConnection[];
  onAddConnection: () => void;
  onConfirmConnection: () => void;
};

export const Connections = (props: ConnectionsProps) => {
  return (
    <>
      <CircleItem
        label="UserName"
        buttons={[
          {
            onClick: () => console.log('Button 1 clicked'),
            tooltip: 'Close Connection',
            icon: <XIcon />,
          },
        ]}
      >
        <UserRoundIcon size={32} />
      </CircleItem>

      <CircleItem
        label="..."
        isLoading={true}
        buttons={[
          {
            onClick: () => console.log('Button 1 clicked'),
            tooltip: 'Close Connection',
            icon: <XIcon />,
          },
          {
            onClick: () => console.log('Button 2 clicked'),
            tooltip: 'Show Signal',
            icon: <QrCodeIcon />,
          },
        ]}
      >
        <EarIcon size={32} />
      </CircleItem>
    </>
  );
};
