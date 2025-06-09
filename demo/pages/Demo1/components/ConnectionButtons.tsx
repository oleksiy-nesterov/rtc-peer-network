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
    </>
  );
};
