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

import { useThemeToggle } from '../hooks/useThemeToggle';

type HeaderProps = {
  onNewConnection: () => void;
  onScanConnectionOffer: () => void;
  onPasteConnectionOffer: () => void;
  onScanConnectionAnswer: () => void;
  onPasteConnectionAnswer: () => void;
};

export const Header = (props: HeaderProps) => {
  const { appearance, toggle } = useThemeToggle();
  const { accentColor } = useThemeContext();

  const {
    onNewConnection,
    onScanConnectionOffer,
    onPasteConnectionOffer,
    onScanConnectionAnswer,
    onPasteConnectionAnswer,
  } = props;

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
              <DropdownMenu.Item onClick={onScanConnectionOffer}>
                Scan Connection Offer QR
              </DropdownMenu.Item>
              <DropdownMenu.Item onClick={onPasteConnectionOffer}>
                Paste Connection Offer
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger>
              <Button variant="soft">
                Confirm Connection
                <DropdownMenu.TriggerIcon />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content>
              <DropdownMenu.Item onClick={onScanConnectionAnswer}>
                Scan Connection Answer QR
              </DropdownMenu.Item>
              <DropdownMenu.Item onClick={onPasteConnectionAnswer}>
                Paste Connection Answer
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Root>

          <IconButton variant="ghost" radius="full" ml="3" onClick={toggle}>
            {appearance === 'dark' ? <MoonIcon /> : <SunIcon />}
          </IconButton>
        </Flex>
      </Flex>
      <Separator my="0" size="4" color={accentColor} />
    </>
  );
};
