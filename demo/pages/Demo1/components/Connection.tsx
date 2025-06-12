import { MailIcon } from 'lucide-react';
import React from 'react';
import { ConnectionChat } from './ConnectionChat';
import { ConnectionDetails } from './ConnectionDetails';
import { ImageButton } from '../../../components/ImageButton';
import { InputWithButton } from '../../../components/InputWithButton';

type ConnectionProps = {
  id: string;
  senderId: string;
  recipientId?: string;
  connectionState?: string;
  signalingState?: string;
  onClose: (id: string) => void;
  onShowSignalMessage?: (id: string) => void;
  onSendMessage?: (id: string, value: string) => void;
  onSendFile?: (id: string, file: File) => void;
};

export const Connection = (props: ConnectionProps) => {
  const {
    id,
    senderId,
    recipientId,
    connectionState,
    signalingState,
    onClose,
    onShowSignalMessage,
    onSendMessage,
    onSendFile,
  } = props;

  const sendMessage = (value: string) => {
    onSendMessage?.(id, value);
  };

  const sendFile = (file: File) => {
    onSendFile?.(id, file);
  };

  return (
    <div className="rounded-lg border-3 border-current">
      <div className="flex flex-col sm:flex-row min-h-[160px] resize-y overflow-hidden">
        <div className="p-2">
          <ConnectionDetails
            id={id}
            recipientId={recipientId}
            connectionState={connectionState}
            signalingState={signalingState}
            onClose={onClose}
            onShowSignalMessage={onShowSignalMessage}
          />
        </div>
        <div className="flex-1 overflow-hidden">
          {connectionState === 'connected' ? (
            <ConnectionChat className="h-full max-h-full" connectionId={id} senderId={senderId}>
              {onSendMessage && (
                <InputWithButton
                  onSubmit={sendMessage}
                  placeholder="Enter message..."
                  buttonLabel="Send"
                  icon={<MailIcon />}
                  className="border-t border-current pt-2"
                >
                  {onSendFile && <ImageButton onImage={sendFile} />}
                </InputWithButton>
              )}
            </ConnectionChat>
          ) : null}
        </div>
      </div>
    </div>
  );
};
