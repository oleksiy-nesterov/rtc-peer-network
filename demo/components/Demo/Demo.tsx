import './styles.css';
import { Flex, ScrollArea } from '@radix-ui/themes';
import { useCallback, useState } from 'react';

import { RTCPeerMessage } from '../../../src/rtcPeerNetwork.types';
import { useRTCPeerNetwork } from '../../../src/rtcPeerNetworkProvider';
import { useSpinnerOverlay } from '../../providers/SpinnerProvider';
import { Alert, AlertProps } from '../Alert';
import { Connection } from '../Connection';
import { Header } from '../Header';

import { QrDialog, QrDialogProps } from '../QrDialog';
import { TextAreaDialog, TextAreaDialogProps } from '../TextAreaDialog';

export const Demo = () => {
  const { network } = useRTCPeerNetwork();
  const { showSpinner, hideSpinner } = useSpinnerOverlay();

  const [isAlert, setIsAlert] = useState(false);
  const [alertProps, setAlertProps] = useState<Omit<AlertProps, 'isOpen' | 'onOpenChange'>>();

  const [isTextAreaDialog, setIsTextAreaDialog] = useState(false);
  const [textAreaDialogProps, setTextAreaDialogProps] =
    useState<Omit<TextAreaDialogProps, 'isOpen' | 'onOpenChange'>>();

  const [isQrDialog, setIsQrDialog] = useState(false);
  const [qrDialogProps, setQrDialogProps] =
    useState<Omit<QrDialogProps, 'isOpen' | 'onOpenChange'>>();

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

  const showSignalMessage = useCallback(
    (id: string) => {
      const connection = network.connections.find((c) => c.id === id);
      if (!connection) return;

      setQrDialogProps({
        title: 'Signal message',
        description: 'Scan or copy the signal message on your device',
        value: network.getSignalMessage(network.connections[network.connections.length - 1], true),
      });
      setIsQrDialog(true);
    },
    [network],
  );

  const newConnection = useCallback(async () => {
    showSpinner();
    await network.createConnectionWithLocalOffer();
    showSignalMessage(network.connections[network.connections.length - 1].id);
    hideSpinner();
  }, [hideSpinner, network, showSignalMessage, showSpinner]);

  const newConnectionWithSignal = useCallback(() => {
    setTextAreaDialogProps({
      title: 'Use connection signal',
      description: 'Paste here connection signal from your device to create new connection',
      onApply: (data: string) => {
        const message: RTCPeerMessage<{ offer: string }> = JSON.parse(data);
        network.createConnectionByRemoteOffer(message.from, message.data.offer);
      },
    });
    setIsTextAreaDialog(true);
  }, [network]);

  const confirmConnectionBySignal = useCallback(() => {
    setTextAreaDialogProps({
      title: 'Use connection signal',
      description: 'Paste here connection signal from your device to confirm connection',
      onApply: (data: string) => {
        const message: RTCPeerMessage<{ answer: string; offerHash: string }> = JSON.parse(data);
        network.applyRemoteAnswer(message.from, message.data.offerHash, message.data.answer);
      },
    });
    setIsTextAreaDialog(true);
  }, [network]);

  return (
    <>
      <Flex height="100dvh" direction="column">
        <Header
          onNewConnection={newConnection}
          onNewConnectionWithSignal={newConnectionWithSignal}
          onConfirmConnectionBySignal={confirmConnectionBySignal}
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

              return (
                <Connection
                  key={`${id}-${updatedAt}`}
                  id={id}
                  recipientId={recipientId}
                  connectionState={connectionState}
                  signalingState={signalingState}
                  onClose={closeConnection}
                  onShowSignalMessage={
                    connection.hasLocalDescriptionOffer || connection.hasLocalDescriptionAnswer
                      ? showSignalMessage
                      : undefined
                  }
                />
              );
            })}
          </Flex>
        </ScrollArea>
      </Flex>

      <TextAreaDialog
        isOpen={isTextAreaDialog}
        onOpenChange={setIsTextAreaDialog}
        {...textAreaDialogProps}
      />

      <QrDialog isOpen={isQrDialog} onOpenChange={setIsQrDialog} {...qrDialogProps} />

      <Alert isOpen={isAlert} onOpenChange={setIsAlert} {...alertProps} />
    </>
  );
};
