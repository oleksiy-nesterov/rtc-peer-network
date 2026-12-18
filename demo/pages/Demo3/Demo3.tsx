import { RtcNetworkProvider, useRtcNetwork } from '@rtc/rtcNetworkProvider';
import { Plus, ScanLine, Server } from 'lucide-react';
import { useState } from 'react';
import { Header } from '../../components/Header';
import { Instructions } from '../../components/Instructions';
import { BackToDemos } from '../../components/Navigation';
import { PairingDialog } from '../../components/PairingDialog';
import { ThemeModeSwitcher } from '../../components/ThemeModeSwitcher';
import { Area } from './components/Area';
import { useArea } from './useArea';
import { Button } from '@/shadcn/ui/button';

const config = { disableRecipientSharing: true };

const Session = () => {
  const { network } = useRtcNetwork();
  const [role, setRole] = useState<'server' | 'client'>();
  const [pairing, setPairing] = useState(false);
  const { items, self, onMove } = useArea(role);

  const start = (next: 'server' | 'client') => {
    setRole(next);
    setPairing(true);
  };

  return (
    <main className="relative flex h-dvh w-full flex-col">
      {network.isLive ? (
        <>
          <Header
            before={<BackToDemos />}
            title="Demo 3"
            subtitle={role === 'server' ? 'Server' : 'Client'}
          >
            {role === 'server' ? (
              <Button className="min-h-11" onClick={() => start('server')}>
                <Plus /> Add Client
              </Button>
            ) : (
              <div className="flex items-center gap-2 font-medium">
                <span
                  className="size-4 shrink-0 rounded-full border border-current"
                  style={{ backgroundColor: self?.color }}
                />
                <span className="max-w-[35vw] truncate">{network.id}</span>
              </div>
            )}
            <ThemeModeSwitcher />
          </Header>
          <Area items={items} onMove={onMove} />
        </>
      ) : (
        <>
          <div className="flex items-center justify-between p-2">
            <BackToDemos />
            <ThemeModeSwitcher />
          </div>
          <div className="flex min-h-0 flex-1 overflow-y-auto">
            <div className="m-auto flex w-full max-w-md flex-col items-center gap-4 px-4 pt-4 pb-16">
              <div className="flex gap-3">
                <Button size="lg" className="min-h-11" onClick={() => start('server')}>
                  <Server /> Server
                </Button>
                <Button size="lg" className="min-h-11" onClick={() => start('client')}>
                  <ScanLine /> Client
                </Button>
              </div>
              <Instructions name="Demo 3">
                <ol className="list-decimal space-y-1.5 ps-5">
                  <li>
                    Open Demo 3 on both devices. Choose <strong>Server</strong> on the first device.
                  </li>
                  <li>
                    Choose <strong>Client</strong> on the second device and scan the server’s QR
                    code.
                  </li>
                  <li>
                    On the server, choose <strong>Scan QR Answer</strong> and scan the client’s
                    reply.
                  </li>
                </ol>
                <p>
                  Tap the area on a client to move your dot on every screen. Use{' '}
                  <strong>Add Client</strong> on the server to invite another device.
                </p>
              </Instructions>
            </div>
          </div>
        </>
      )}
      {pairing && (
        <PairingDialog
          mode={role === 'server' ? 'show' : 'scan'}
          inviteHint="On the other device, choose Client and scan this code."
          onClose={() => setPairing(false)}
        />
      )}
    </main>
  );
};

const Demo3 = () => (
  <RtcNetworkProvider config={config}>
    <Session />
  </RtcNetworkProvider>
);

export default Demo3;
