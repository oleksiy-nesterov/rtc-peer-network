import { QrCodeIcon, TrashIcon } from 'lucide-react';
import React from 'react';
import { Details } from '../../../components/Details';
import { Badge } from '@/shadcn/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shadcn/ui/tooltip';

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
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge onClick={close} className="h-5 min-w-5 w-5 rounded-full px-0 cursor-pointer">
                  <TrashIcon />
                </Badge>
              </TooltipTrigger>
              <TooltipContent>Close connection</TooltipContent>
            </Tooltip>
            {onShowSignalMessage && connectionState !== 'connected' ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge
                    onClick={showSignalMessage}
                    className="h-5 min-w-5 w-5 rounded-full px-0 cursor-pointer"
                  >
                    <QrCodeIcon />
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>Show signal message</TooltipContent>
              </Tooltip>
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
