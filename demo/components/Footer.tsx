import { MailOpen } from 'lucide-react';
import React from 'react';
import { InputWithButton } from './InputWithButton';
import { Separator } from '@/shadcn/ui/separator';

type FooterProps = {
  onSendMessage: (message: string) => void;
  children?: React.ReactNode;
};

export const Footer = (props: FooterProps) => {
  const { onSendMessage, children } = props;

  return (
    <>
      <Separator />
      <div className="p-2">
        <InputWithButton
          onSubmit={onSendMessage}
          placeholder="Send brodcast message..."
          buttonLabel="Send"
          icon={<MailOpen />}
        >
          {children}
        </InputWithButton>
      </div>
    </>
  );
};
