import RtcConnection from '@rtc/rtcConnection';
import { RtcConnectionEventType, RtcNetworkConnectionEvent } from '@rtc/rtcEventListener';
import { decompressMessage } from '@rtc/rtcNetwork.utils';
import { useRtcNetwork } from '@rtc/rtcNetworkProvider';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from '../providers/PopUpsProvider/popups/Alert';
import { AlertQr } from '../providers/PopUpsProvider/popups/AlertQr';
import { QrPicker } from './QrPicker';
import { Button } from '@/shadcn/ui/button';

export type PairingMode = 'show' | 'scan';

const steps = {
  preparing: ['Preparing QR code…', 'Keep this window open.'],
  offer: ['Show QR', 'On the other device, choose Connect → Connect with QR.'],
  answer: ['QR answer', 'On the first device, choose Scan QR Answer and scan this code.'],
  connecting: ['Connecting…', 'Keep both devices online until the connection opens.'],
  failed: ['Connection failed', 'Close this window and start again with a new QR code.'],
};

type PairingDialogProps = { mode: PairingMode; onClose: () => void; inviteHint?: string };

export const PairingDialog = ({ mode, onClose, inviteHint }: PairingDialogProps) => {
  const { network } = useRtcNetwork();
  const [step, setStep] = useState<keyof typeof steps | 'scan' | 'confirm'>(
    mode === 'show' ? 'preparing' : 'scan',
  );
  const [qr, setQr] = useState('');
  const pending = useRef<RtcConnection | null>(null);
  const closed = useRef(false);

  const showCode = useCallback(
    (connection: RtcConnection | null) => {
      if (closed.current) {
        connection?.destroy();
        return;
      }
      if (!connection || connection.isDestroyed) {
        setStep('failed');
        return;
      }
      pending.current = connection;
      const value = network.getSignalMessageStr(connection);
      // A level L QR code holds up to 4296 Base45 characters.
      if (!value || value.length > 4296) {
        connection.destroy();
        return;
      }
      setQr(value);
      setStep(connection.hasLocalDescriptionOffer ? 'offer' : 'answer');
    },
    [network],
  );

  useEffect(() => {
    closed.current = false;
    if (mode === 'show') void network.createConnectionWithLocalOffer().then(showCode);

    return () => {
      closed.current = true;
      if (!pending.current?.isLive) pending.current?.destroy();
    };
  }, [mode, network, showCode]);

  useEffect(() => {
    const update = ({ detail }: RtcNetworkConnectionEvent) => {
      const connection = pending.current;
      if (!connection || detail.connectionId !== connection.id) return;
      if (connection.isLive) onClose();
      else if (connection.isDestroyed) setStep('failed');
    };
    network.on(RtcConnectionEventType.CONNECTION_CHANGED, update);
    network.on(RtcConnectionEventType.CONNECTION_DESTROYED, update);
    return () => {
      network.off(RtcConnectionEventType.CONNECTION_CHANGED, update);
      network.off(RtcConnectionEventType.CONNECTION_DESTROYED, update);
    };
  }, [network, onClose]);

  const read = (text: string) => {
    const message = decompressMessage(text);
    const meta = message?.meta;
    if (
      !message ||
      typeof message.from !== 'string' ||
      !message.from ||
      !meta ||
      typeof meta !== 'object'
    ) {
      return 'Invalid code. Scan a connection QR code.';
    }
    if (message.from === network.id) return 'Scan the code on the other device.';
    if (network.getConnectionByRecipientId(message.from)?.isLive)
      return 'Already connected to this device.';

    if (step === 'scan') {
      if (!('offer' in meta) || typeof meta.offer !== 'string')
        return 'Scan the invitation, not the answer.';
      setStep('preparing');
      void network.createConnectionByRemoteOffer(message.from, meta.offer).then(showCode);
      return;
    }

    if (
      !('answer' in meta) ||
      typeof meta.answer !== 'string' ||
      !pending.current ||
      meta.offerHash !== pending.current.localDescriptionHash
    ) {
      return 'This answer does not match your QR code. Try again.';
    }
    setStep('connecting');
    void network.applyRemoteAnswer(message.from, meta.offerHash, meta.answer).then((ok) => {
      if (!ok) setStep('failed');
    });
  };

  if (step === 'scan' || step === 'confirm') {
    const cancelScan = step === 'scan' ? onClose : () => setStep('offer');
    return (
      <section
        className="fixed inset-0 z-50 grid place-items-center overflow-auto bg-background p-4 text-center"
        aria-label={step === 'scan' ? 'Scan QR' : 'Scan QR answer'}
        onKeyDown={(event) => {
          if (event.key === 'Escape') cancelScan();
        }}
      >
        <div className="w-full max-w-xl space-y-4">
          <QrPicker cameraOnly onRead={read} />
          <Button autoFocus variant="outline" className="min-h-11 w-full" onClick={cancelScan}>
            {step === 'scan' ? 'Cancel' : 'Show QR again'}
          </Button>
        </div>
      </section>
    );
  }

  const [title, description] = steps[step];
  const popup = {
    isOpen: true,
    onOpenChange: (open: boolean) => {
      if (!open) onClose();
    },
    title: step === 'offer' ? <span className="sr-only">{title}</span> : title,
    description: step === 'offer' ? (inviteHint ?? description) : description,
  };

  if (step !== 'offer' && step !== 'answer') return <Alert {...popup} />;

  return (
    <AlertQr
      {...popup}
      value={qr}
      showCopy={false}
      buttons={
        step === 'offer' ? [{ label: 'Scan QR Answer', onClick: () => setStep('confirm') }] : []
      }
    />
  );
};
