import { QrCodeIcon, TrashIcon } from 'lucide-react';
import React from 'react';
import { BadgeButton } from '../../../components/BadgeButton';
import { Details } from '../../../components/Details';

type ConnectionDetailsProps = {
  id: string;
  recipientId?: string;
  connectionState?: string;
  signalingState?: string;
  onClose: (id: string) => void;
  onShowSignalMessage?: (id: string) => void;
};

export const ConnectionDetails = (props: ConnectionDetailsProps) => {
  const {
    id,
    recipientId = '-',
    connectionState,
    signalingState,
    onClose,
    onShowSignalMessage,
  } = props;

  const close = () => {
    onClose(id);
  };

  const showSignalMessage = () => {
    onShowSignalMessage?.(id);
  };

  return (
    <Details
      header={
        <div className="flex items-center justify-between gap-5">
          {id}
          <div className="flex gap-2">
            <BadgeButton onClick={close} tooltip="Close connection">
              <TrashIcon />
            </BadgeButton>
            {onShowSignalMessage && connectionState !== 'connected' ? (
              <BadgeButton onClick={showSignalMessage} tooltip="Show signal message">
                <QrCodeIcon />
              </BadgeButton>
            ) : null}
          </div>
        </div>
      }
      items={[
        { label: 'Recipient', value: recipientId },
        {
          label: 'State',
          value: connectionState,
        },
        {
          label: 'Signal',
          value: signalingState,
        },
      ]}
    />
  );
};
