import { SunIcon, MoonIcon } from '@radix-ui/react-icons';
import { Button, DropdownMenu, Flex, Heading, IconButton, Separator, useThemeContext } from '@radix-ui/themes';

import { useThemeToggle } from '../hooks/useThemeToggle';

export const Header = () => {
  const { appearance, toggle } = useThemeToggle();
  const { accentColor } = useThemeContext();

  return (
    <>
      <Flex justify="between" align="center" p="5" gap="3">
        <Heading as="h3" size="5" trim="both">
          RTC Peer Network
        </Heading>
        <Flex gap="3" align="center">
          <Button variant="outline">Init Connection</Button>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger>
              <Button variant="soft">
                Confirm Connection
                <DropdownMenu.TriggerIcon />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content>
              <DropdownMenu.Item>Scan QR</DropdownMenu.Item>
              <DropdownMenu.Item>Paste</DropdownMenu.Item>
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
