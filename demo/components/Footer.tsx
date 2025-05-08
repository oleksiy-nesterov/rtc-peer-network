import { EnvelopeClosedIcon } from '@radix-ui/react-icons';
import { Separator, useThemeContext } from '@radix-ui/themes';
import { InputWithButton } from './InputWithButton';

type FooterProps = {
  onSendMessage: (message: string) => void;
};

export const Footer = (props: FooterProps) => {
  const { onSendMessage } = props;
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
      />
    </>
  );
};
