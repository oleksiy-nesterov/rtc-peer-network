import RtcConnection from '@rtc/rtcConnection';
import { useRtcNetwork, withRtcNetworkProvider } from '@rtc/rtcNetworkProvider';
import { MailOpen } from 'lucide-react';
import React, { useCallback, useState } from 'react';

import { Connection } from './components/Connection';
import { ConnectionButtons } from './components/ConnectionButtons';
import { DemoInstructions } from './components/DemoInstructions';
import { SignalPrompt } from './components/SignalPrompt';
import { Alert, AlertProps } from '../../providers/PopUpsProvider/popups/Alert';
import { AlertQr } from '../../providers/PopUpsProvider/popups/AlertQr';
import { Footer } from '../../components/Footer';
import { Header } from '../../components/Header';

import { ImageButton } from '../../components/ImageButton';
import { InputWithButton } from '../../components/InputWithButton';
import { BackToDemos } from '../../components/Navigation';
import { ThemeModeSwitcher } from '../../components/ThemeModeSwitcher';
import { useSpinnerOverlay } from '../../providers/SpinnerOverlayProvider';
import { Checkbox } from '@/shadcn/ui/checkbox';
import { Label } from '@/shadcn/ui/label';
import { ScrollArea, ScrollBar } from '@/shadcn/ui/scroll-area';

const Demo1 = () => {
  const { network } = useRtcNetwork();
  const { showSpinner, hideSpinner } = useSpinnerOverlay();

  const [isAlert, setIsAlert] = useState(false);
  const [alertProps, setAlertProps] = useState<Omit<AlertProps, 'isOpen' | 'onOpenChange'>>();

  const [isAlertQr, setIsAlertQr] = useState(false);
  const [signalConnection, setSignalConnection] = useState<RtcConnection>();
  const [includeHostCandidates, setIncludeHostCandidates] = useState(true);

  const [signalPrompt, setSignalPrompt] = useState<{ kind: 'offer' | 'answer'; isOpen: boolean }>({
    kind: 'offer',
    isOpen: false,
  });

  const closeConnection = useCallback(
    (id: string) => {
      setAlertProps({
        title: 'Close connection',
        description: 'Are you sure you want to close this connection?',
        buttons: [
          {
            label: 'Close Connection',
            onClick: () => {
              network.getConnectionById(id)?.destroy();
              setIsAlert(false);
            },
          },
        ],
      });
      setIsAlert(true);
    },
    [network],
  );

  const showSignalMessage = useCallback(
    (id: string) => {
      const connection = network.connections.find((c) => c.id === id);
      if (!connection) return;

      setSignalConnection(connection);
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
    try {
      const connection = await network.createConnectionWithLocalOffer();
      if (connection) showSignalMessage(connection.id);
    } finally {
      hideSpinner();
    }
  }, [hideSpinner, network, showSignalMessage, showSpinner]);

  return (
    <>
      <div className="flex h-dvh w-full flex-col">
        <Header
          before={<BackToDemos />}
          title="RTC Network Demo 1"
          subtitle={network.id}
          stackOnMobile
        >
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:flex sm:flex-none">
            <ConnectionButtons
              onNewConnection={newConnection}
              onNewConnectionWithSignal={() => setSignalPrompt({ kind: 'offer', isOpen: true })}
              onConfirmConnectionBySignal={() => setSignalPrompt({ kind: 'answer', isOpen: true })}
            />
          </div>
          <ThemeModeSwitcher />
        </Header>
        <ScrollArea className="min-h-0 flex-1 p-2">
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
            <DemoInstructions />
          </div>
          <ScrollBar orientation="vertical" />
        </ScrollArea>
        {network.isLive ? (
          <Footer>
            <InputWithButton
              onSubmit={sendBroadcastMessage}
              placeholder="Broadcast message..."
              buttonLabel="Send"
              icon={<MailOpen />}
            >
              <ImageButton onImage={sendBroadcastFile} />
            </InputWithButton>
          </Footer>
        ) : null}
      </div>

      <SignalPrompt
        {...signalPrompt}
        onOpenChange={(isOpen) => setSignalPrompt((prompt) => ({ ...prompt, isOpen }))}
        onApply={applySignalMessage}
      />

      <AlertQr
        isOpen={isAlertQr}
        onOpenChange={setIsAlertQr}
        title="Signal message"
        description="Scan or copy the signal message on your device"
        value={
          signalConnection && network.getSignalMessageStr(signalConnection, includeHostCandidates)
        }
      >
        <Label className="min-h-11">
          <Checkbox
            checked={includeHostCandidates}
            onCheckedChange={(checked) => setIncludeHostCandidates(checked === true)}
          />
          Include local candidates
        </Label>
      </AlertQr>

      <Alert isOpen={isAlert} onOpenChange={setIsAlert} {...alertProps} />
    </>
  );
};

export default withRtcNetworkProvider(Demo1);
