import { Flex, ScrollArea, Section } from '@radix-ui/themes';

import { Connection } from './Connection';
import { Header } from './Header';

export const Demo = () => {
  return (
    <Flex height="100dvh" direction="column">
      <Header />
      <ScrollArea type="always" scrollbars="vertical" style={{ flex: 1 }}>
        <Flex direction="column" gap="3" p="5">
          <Connection />
          <Connection />
          <Connection />
        </Flex>
      </ScrollArea>
    </Flex>
  );
};
