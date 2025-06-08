import { ChevronDownIcon, MoonIcon, SunIcon } from 'lucide-react';
import { useThemeMode } from '../providers/ThemeModeProvider';
import { Button } from '@/shadcn/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shadcn/ui/dropdown-menu';
import { Separator } from '@/shadcn/ui/separator';

type HeaderProps = {
  networkId: string;
  onNewConnection: () => void;
  onNewConnectionWithSignal: () => void;
  onConfirmConnectionBySignal: () => void;
};

export const Header = (props: HeaderProps) => {
  const { mode, setMode } = useThemeMode();

  const toggle = () => {
    setMode(mode === 'light' ? 'dark' : 'light');
  };

  const { networkId, onNewConnection, onNewConnectionWithSignal, onConfirmConnectionBySignal } =
    props;

  return (
    <>
      <div className="flex justify-between items-center p-2">
        <div>
          <h3 className="font-semibold leading-none">RTC Peer Network</h3>
          {networkId}
        </div>
        <div className="flex items-center gap-1.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary">
                Create Connection
                <ChevronDownIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={onNewConnection}>New Connection</DropdownMenuItem>
                <DropdownMenuItem onClick={onNewConnectionWithSignal}>
                  Use Connection Signal
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button onClick={onConfirmConnectionBySignal}>Confirm Connection</Button>

          <Button variant="ghost" className="rounded-full" onClick={toggle}>
            {mode === 'dark' ? <MoonIcon /> : <SunIcon />}
          </Button>
        </div>
      </div>
      <Separator />
    </>
  );
};
