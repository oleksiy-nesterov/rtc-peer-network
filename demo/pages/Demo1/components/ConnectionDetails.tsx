import { QrCodeIcon, TrashIcon } from 'lucide-react';
import React from 'react';
import { Details } from '../../../components/Details';
import { Button } from '@/shadcn/ui/button';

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
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 break-all whitespace-normal">{id}</span>
          <div className="flex shrink-0 gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11 sm:size-8"
              onClick={close}
              aria-label="Close connection"
            >
              <TrashIcon />
            </Button>
            {onShowSignalMessage && connectionState !== 'connected' ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11 sm:size-8"
                onClick={showSignalMessage}
                aria-label="Show signal message"
              >
                <QrCodeIcon />
              </Button>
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
