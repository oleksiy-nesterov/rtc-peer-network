import './styles.css';
import { Flex, ScrollArea } from '@radix-ui/themes';
import { useCallback, useState } from 'react';

import { useSpinnerOverlay } from '../../providers/SpinnerProvider';
import { Alert, AlertProps } from '../Alert';
import { Connection } from '../Connection';
import { FileButton } from '../FileButton';
import { Footer } from '../Footer';
import { Header } from '../Header';

import { QrDialog, QrDialogProps } from '../QrDialog';
import { TextAreaDialog, TextAreaDialogProps } from '../TextAreaDialog';
import { useRtcNetwork } from '@/rtcNetworkProvider';

export const Demo = () => {
  const { network } = useRtcNetwork();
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
          network.closeConnectionById(id);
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
        value: network.getSignalMessageStr(connection, true),
      });
      setIsQrDialog(true);
    },
    [network],
  );

  const applySignalMessage = useCallback(
    (signal: string) => {
      network.dropMessageStr(signal, true);
    },
    [network],
  );

  const sendMessage = (id: string, message: string) => {
    const connection = network.connections.find((c) => c.id === id);
    if (!connection) return;
    network.sendMessage(message, connection);
  };

  const sendFile = (id: string, file: File) => {
    const connection = network.connections.find((c) => c.id === id);
    if (!connection) return;
    network.sendFile(file, connection);
  };

  const sendBroadcastMessage = (message: string) => {
    network.sendMessageToRecipients(message, network.recipients);
  };

  const sendBroadcastFile = (file: File) => {
    network.sendFileToRecipients(file, network.recipients);
  };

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
      onApply: applySignalMessage,
    });
    setIsTextAreaDialog(true);
  }, [applySignalMessage]);

  const confirmConnectionBySignal = useCallback(() => {
    setTextAreaDialogProps({
      title: 'Use connection signal',
      description: 'Paste here connection signal from your device to confirm connection',
      onApply: applySignalMessage,
    });
    setIsTextAreaDialog(true);
  }, [applySignalMessage]);

  return (
    <>
      <Flex height="100dvh" direction="column">
        <Header
          networkId={network.id}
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
                  senderId={network.id}
                  recipientId={recipientId}
                  connectionState={connectionState}
                  signalingState={signalingState}
                  onClose={closeConnection}
                  onSendMessage={sendMessage}
                  onSendFile={sendFile}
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
        {network.isLive ? (
          <Footer onSendMessage={sendBroadcastMessage}>
            <FileButton onFile={sendBroadcastFile} accept=".png,.jpg" />
          </Footer>
        ) : null}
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
