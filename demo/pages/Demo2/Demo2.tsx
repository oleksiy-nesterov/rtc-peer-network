import { useRtcNetwork, withRtcNetworkProvider } from '@rtc/rtcNetworkProvider';
import { ChevronDown, QrCode, ScanLine } from 'lucide-react';
import { useState } from 'react';
import { DemoLinks } from '../../components/DemoLinks';
import { Header } from '../../components/Header';
import { BackToDemos } from '../../components/Navigation';
import { ThemeModeSwitcher } from '../../components/ThemeModeSwitcher';
import { DemoInstructions } from './components/DemoInstructions';
import { GroupChat } from './components/GroupChat';
import { PairingDialog, PairingMode } from './components/PairingDialog';
import { Button } from '@/shadcn/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shadcn/ui/dropdown-menu';

const Demo2 = withRtcNetworkProvider(() => {
  const { network } = useRtcNetwork();
  const [mode, setMode] = useState<PairingMode>();
  const peers = network.connections.filter((connection) => connection.isLive);
  const connect = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="lg" className={peers.length ? 'min-h-11 px-3 sm:px-6' : 'min-h-11'}>
          Connect <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={peers.length ? 'end' : 'center'}>
        <DropdownMenuItem className="min-h-11" onSelect={() => setMode('show')}>
          <QrCode /> Show QR
        </DropdownMenuItem>
        <DropdownMenuItem className="min-h-11" onSelect={() => setMode('scan')}>
          <ScanLine /> Scan QR
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <main className="relative flex h-dvh w-full flex-col">
      {peers.length ? (
        <>
          <Header
            before={<BackToDemos />}
            title="RTC Network Demo 2"
            subtitle={`${peers.length + 1} participants`}
          >
            {connect}
            <ThemeModeSwitcher />
          </Header>
          <div className="max-h-[40dvh] shrink-0 overflow-y-auto">
            <DemoInstructions connected />
          </div>
          <GroupChat />
        </>
      ) : (
        <>
          <div className="flex items-center justify-between p-2">
            <BackToDemos />
            <ThemeModeSwitcher />
          </div>
          <div className="flex min-h-0 flex-1 overflow-y-auto">
            <div className="m-auto flex w-full max-w-md flex-col items-center gap-4 px-4 pt-4 pb-16">
              <DemoLinks name="Demo 2" qrOnly />
              {connect}
              <DemoInstructions />
            </div>
          </div>
        </>
      )}
      {mode && <PairingDialog mode={mode} onClose={() => setMode(undefined)} />}
    </main>
  );
});

export default Demo2;
