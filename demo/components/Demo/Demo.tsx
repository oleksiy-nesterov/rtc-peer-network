import './styles.css';
import { Flex, ScrollArea } from '@radix-ui/themes';
import { useCallback, useState } from 'react';

import { useRTCPeerNetwork } from '../../../src/rtcPeerNetworkProvider';
import { Alert, AlertProps } from '../Alert';
import { Connection } from '../Connection';

import { Header } from '../Header';

import { TextAreaDialog } from '../TextAreaDialog';

export const Demo = () => {
  const { network } = useRTCPeerNetwork();
  const [isPastOfferDialog, setIsPastOfferDialog] = useState(false);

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

  const copyConnectionOffer = useCallback(
    (id: string) => {
      // ...
    },
    [network],
  );

  const pasteConnectionOffer = useCallback(() => {
    setIsPastOfferDialog(true);
  }, []);

  const scanConnectionOffer = useCallback(() => {
    // ...
  }, []);

  const applyConnectionOffer = useCallback((offer: string) => {
    console.log(offer);
  }, []);

  return (
    <>
      <Flex height="100dvh" direction="column">
        <Header
          onNewConnection={newConnection}
          onPasteConnectionOffer={pasteConnectionOffer}
          onScanConnectionOffer={scanConnectionOffer}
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
                  onOfferCopy={copyConnectionOffer}
                />
              );
            })}
          </Flex>
        </ScrollArea>
      </Flex>

      <TextAreaDialog
        isOpen={isPastOfferDialog}
        onOpenChange={setIsPastOfferDialog}
        title="Paste connection offer"
        description="Paste here connection offer from your device"
        onApply={applyConnectionOffer}
      />

      <Alert isOpen={isAlert} onOpenChange={setIsAlert} {...alertProps} />
    </>
  );
};
