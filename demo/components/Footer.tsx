import { EnvelopeClosedIcon } from '@radix-ui/react-icons';
import { Separator, useThemeContext } from '@radix-ui/themes';
import React from 'react';
import { InputWithButton } from './InputWithButton';

type FooterProps = {
  onSendMessage: (message: string) => void;
  children?: React.ReactNode;
};

export const Footer = (props: FooterProps) => {
  const { onSendMessage, children } = props;
  const { accentColor } = useThemeContext();

  return (
    <>
      <Separator my="0" size="4" color={accentColor} />
      <InputWithButton
        onInput={onSendMessage}
        placeholder="Send brodcast message..."
        buttonLabel="Send"
        icon={<EnvelopeClosedIcon />}
        p="5"
        gap="3"
      >
        {children}
      </InputWithButton>
    </>
  );
};
