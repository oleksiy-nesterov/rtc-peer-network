import { ChevronDownIcon } from 'lucide-react';
import { Button } from '@/shadcn/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shadcn/ui/dropdown-menu';

type ConnectionButtonsProps = {
  onNewConnection: () => void;
  onNewConnectionWithSignal: () => void;
  onConfirmConnectionBySignal: () => void;
};

export const ConnectionButtons = (props: ConnectionButtonsProps) => {
  const { onNewConnection, onNewConnectionWithSignal, onConfirmConnectionBySignal } = props;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="secondary"
            className="min-h-11 gap-1 px-2 text-center leading-tight whitespace-normal sm:min-h-9 sm:px-4"
          >
            Create Connection
            <ChevronDownIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuItem className="min-h-11 sm:min-h-0" onClick={onNewConnection}>
              New Connection
            </DropdownMenuItem>
            <DropdownMenuItem className="min-h-11 sm:min-h-0" onClick={onNewConnectionWithSignal}>
              Use Connection Signal
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button
        className="min-h-11 px-2 text-center leading-tight whitespace-normal sm:min-h-9 sm:px-4"
        onClick={onConfirmConnectionBySignal}
      >
        Confirm Connection
      </Button>
    </>
  );
};
