import './styles.css';
import { Flex, ScrollArea } from '@radix-ui/themes';
import { useCallback, useState } from 'react';

import { RTCPeerMessage } from '../../../src/rtcPeerNetwork.types';
import { useRTCPeerNetwork } from '../../../src/rtcPeerNetworkProvider';
import { Alert, AlertProps } from '../Alert';
import { Connection } from '../Connection';

import { Header } from '../Header';

import { TextAreaDialog, TextAreaDialogProps } from '../TextAreaDialog';

export const Demo = () => {
  const { network } = useRTCPeerNetwork();
  const [isPastDialog, setIsPastDialog] = useState(false);
  const [pastDialogProps, setPastDialogProps] =
    useState<Omit<TextAreaDialogProps, 'isOpen' | 'onOpenChange'>>();

  const [isAlert, setIsAlert] = useState(false);
  const [alertProps, setAlertProps] = useState<Omit<AlertProps, 'isOpen' | 'onOpenChange'>>();

  const newConnection = useCallback(() => {
    network.createConnectionWithLocalOffer();
  }, [network]);

  const closeConnection = useCallback(
    (id: string) => {
      setAlertProps({
        title: 'Close connection',
        description: 'Are you sure you want to close this connection?',
        actionLabel: 'Close Connection',
        onAction: () => {
          network.closeConnection(id);
        },
      });
      setIsAlert(true);
    },
    [network],
  );

  const pasteConnectionOffer = useCallback(() => {
    setPastDialogProps({
      title: 'Paste connection offer',
      description: 'Paste here connection offer from your device',
      onApply: (data: string) => {
        const message: RTCPeerMessage<{ offer: string }> = JSON.parse(data);
        network.createConnectionByRemoteOffer(message.from, message.data.offer);
      },
    });
    setIsPastDialog(true);
  }, [network]);

  const scanConnectionOffer = useCallback(() => {
    // ...
  }, []);

  const pasteConnectionAnswer = useCallback(() => {
    setPastDialogProps({
      title: 'Paste connection answer',
      description: 'Paste here connection answer from your device',
      onApply: (data: string) => {
        const message: RTCPeerMessage<{ answer: string; offerHash: string }> = JSON.parse(data);
        network.applyRemoteAnswer(message.from, message.data.offerHash, message.data.answer);
      },
    });
    setIsPastDialog(true);
  }, [network]);

  const scanConnectionAnswer = useCallback(() => {
    // ...
  }, []);

  const applyConnectionOffer = useCallback(
    (data: string) => {
      const message: RTCPeerMessage<{ offer: string }> = JSON.parse(data);
      network.createConnectionByRemoteOffer(message.from, message.data.offer);
    },
    [network],
  );

  return (
    <>
      <Flex height="100dvh" direction="column">
        <Header
          onNewConnection={newConnection}
          onPasteConnectionOffer={pasteConnectionOffer}
          onScanConnectionOffer={scanConnectionOffer}
          onScanConnectionAnswer={scanConnectionAnswer}
          onPasteConnectionAnswer={pasteConnectionAnswer}
        />
        <ScrollArea type="always" scrollbars="vertical" className="scroll-area">
          <Flex direction="column" gap="3" p="5">
            {network.connections.map((connection) => {
              const {
                id,
                updatedAt,
                recipientId,
                peer: { connectionState, signalingState },
              } = connection;

              const localSdpMessage = network.getLocalSdpMessage(connection);

              return (
                <Connection
                  key={`${id}-${updatedAt}`}
                  id={id}
                  recipientId={recipientId}
                  connectionState={connectionState}
                  signalingState={signalingState}
                  onClose={closeConnection}
                  localSdpMessage={localSdpMessage}
                />
              );
            })}
          </Flex>
        </ScrollArea>
      </Flex>

      <TextAreaDialog
        isOpen={isPastDialog}
        onOpenChange={setIsPastDialog}
        title={pastDialogProps?.title}
        description={pastDialogProps?.description}
        onApply={pastDialogProps?.onApply}
      />

      <Alert isOpen={isAlert} onOpenChange={setIsAlert} {...alertProps} />
    </>
  );
};
