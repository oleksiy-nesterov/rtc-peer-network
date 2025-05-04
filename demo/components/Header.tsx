import { SunIcon, MoonIcon } from '@radix-ui/react-icons';
import {
  Button,
  DropdownMenu,
  Flex,
  Heading,
  IconButton,
  Separator,
  useThemeContext,
} from '@radix-ui/themes';

import { useThemeToggle } from '../providers/ThemeToggleProvider';

type HeaderProps = {
  onNewConnection: () => void;
  onNewConnectionWithSignal: () => void;
  onConfirmConnectionBySignal: () => void;
};

export const Header = (props: HeaderProps) => {
  const { accentColor } = useThemeContext();
  const { appearance, toggle } = useThemeToggle();

  const { onNewConnection, onNewConnectionWithSignal, onConfirmConnectionBySignal } = props;

  return (
    <>
      <Flex justify="between" align="center" p="5" gap="3">
        <Heading as="h3" size="5" trim="both">
          RTC Peer Network
        </Heading>
        <Flex gap="3" align="center">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger>
              <Button variant="soft">
                Create Connection
                <DropdownMenu.TriggerIcon />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content>
              <DropdownMenu.Item onClick={onNewConnection}>New Connection</DropdownMenu.Item>
              <DropdownMenu.Item onClick={onNewConnectionWithSignal}>
                Use Connection Signal
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>

          <Button onClick={onConfirmConnectionBySignal}>Confirm Connection</Button>

          <IconButton variant="ghost" radius="full" ml="3" onClick={toggle}>
            {appearance === 'dark' ? <MoonIcon /> : <SunIcon />}
          </IconButton>
        </Flex>
      </Flex>
      <Separator my="0" size="4" color={accentColor} />
    </>
  );
};
