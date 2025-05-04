import { EnvelopeClosedIcon } from '@radix-ui/react-icons';
import { Button, Flex, Separator, TextField, useThemeContext } from '@radix-ui/themes';

import { ChangeEvent, useState } from 'react';

type FooterProps = {
  onSendMessage: (message: string) => void;
};

export const Footer = (props: FooterProps) => {
  const { onSendMessage } = props;
  const { accentColor } = useThemeContext();
  const [currentValue, setCurrentValue] = useState('');

  const change = (e: ChangeEvent<HTMLInputElement>) => {
    setCurrentValue(e.target.value);
  };

  const send = () => {
    onSendMessage(currentValue);
    setCurrentValue('');
  };

  return (
    <>
      <Separator my="0" size="4" color={accentColor} />
      <Flex align="center" p="5" gap="3">
        <TextField.Root
          maxLength={200}
          placeholder="Send brodcast message..."
          value={currentValue}
          onChange={change}
          style={{ flex: 1 }}
        >
          <TextField.Slot>
            <EnvelopeClosedIcon />
          </TextField.Slot>
        </TextField.Root>
        <Button onClick={send}>Send</Button>
      </Flex>
    </>
  );
};
