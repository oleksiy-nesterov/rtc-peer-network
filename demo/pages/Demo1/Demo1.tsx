import RtcConnection from '@rtc/rtcConnection';
import { useRtcNetwork, withRtcNetworkProvider } from '@rtc/rtcNetworkProvider';
import { MailOpen } from 'lucide-react';
import React, { useCallback, useState } from 'react';

import { Connection } from './components/Connection';
import { ConnectionButtons } from './components/ConnectionButtons';
import { Alert, AlertProps } from '../../components/Alert';
import { AlertQr, AlertQrProps } from '../../components/AlertQr';
import { Footer } from '../../components/Footer';
import { Header } from '../../components/Header';

import { ImageButton } from '../../components/ImageButton';
import { InputWithButton } from '../../components/InputWithButton';
import { Navigation } from '../../components/Navigation';
import { PromptText, PromptTextProps } from '../../components/PromptText';
import { ThemeModeSwitcher } from '../../components/ThemeModeSwitcher';
import { useSpinnerOverlay } from '../../providers/SpinnerOverlayProvider';
import { ScrollArea, ScrollBar } from '@/shadcn/ui/scroll-area';

const Demo1 = () => {
  const { network } = useRtcNetwork();
  const { showSpinner, hideSpinner } = useSpinnerOverlay();

  const [isAlert, setIsAlert] = useState(false);
  const [alertProps, setAlertProps] = useState<Omit<AlertProps, 'isOpen' | 'onOpenChange'>>();

  const [isAlertQr, setIsAlertQr] = useState(false);
  const [alertQrProps, setAlertQrProps] = useState<Omit<AlertQrProps, 'isOpen' | 'onOpenChange'>>();

  const [isSignalPrompt, setIsSignalPrompt] = useState(false);
  const [signalPromptProps, setSignalPromptProps] =
    useState<Omit<PromptTextProps, 'isOpen' | 'onOpenChange'>>();

  const closeConnection = useCallback(
    (id: string) => {
      setAlertProps({
        title: 'Close connection',
        description: 'Are you sure you want to close this connection?',
        actionLabel: 'Close Connection',
        onAction: () => {
          network.getConnectionById(id)?.destroy();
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

      setAlertQrProps({
        title: 'Signal message',
        description: 'Scan or copy the signal message on your device',
        value: network.getSignalMessageStr(connection),
      });
      setIsAlertQr(true);
    },
    [network],
  );

  const applySignalMessage = useCallback(
    (signal?: string) => {
      if (!signal) return;
      network.dropMessageStr(signal);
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
    setSignalPromptProps({
      title: 'Use connection signal',
      description: 'Paste here connection signal from your device to create new connection',
      onApply: applySignalMessage,
      breakMode: 'break-all',
    });
    setIsSignalPrompt(true);
  }, [applySignalMessage]);

  const confirmConnectionBySignal = useCallback(() => {
    setSignalPromptProps({
      title: 'Use connection signal',
      description: 'Paste here connection signal from your device to confirm connection',
      onApply: applySignalMessage,
      breakMode: 'break-all',
    });
    setIsSignalPrompt(true);
  }, [applySignalMessage]);

  return (
    <>
      <div className="flex flex-col h-dvh w-dvw">
        <Header
          before={<Navigation label="Demos" mode="menu" index={false} />}
          title="RTC Network Demo 1"
          subtitle={network.id}
        >
          <ConnectionButtons
            onNewConnection={newConnection}
            onNewConnectionWithSignal={newConnectionWithSignal}
            onConfirmConnectionBySignal={confirmConnectionBySignal}
          />
          <ThemeModeSwitcher />
        </Header>
        <ScrollArea className="flex-1 p-2 overflow-y-scroll">
          <div className="flex flex-col flex-1 gap-2">
            {network.connections.map((connection: RtcConnection) => {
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
          </div>
          <ScrollBar orientation="vertical" />
        </ScrollArea>
        {network.isLive ? (
          <Footer>
            <InputWithButton
              onSubmit={sendBroadcastMessage}
              placeholder="Send brodcast message..."
              buttonLabel="Send"
              icon={<MailOpen />}
            >
              <ImageButton onImage={sendBroadcastFile} />
            </InputWithButton>
          </Footer>
        ) : null}
      </div>

      <PromptText isOpen={isSignalPrompt} onOpenChange={setIsSignalPrompt} {...signalPromptProps} />

      <AlertQr isOpen={isAlertQr} onOpenChange={setIsAlertQr} {...alertQrProps} />

      <Alert isOpen={isAlert} onOpenChange={setIsAlert} {...alertProps} />
    </>
  );
};

export default withRtcNetworkProvider(Demo1);
