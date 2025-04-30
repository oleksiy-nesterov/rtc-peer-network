import styled from '@emotion/styled';
import { Cross2Icon } from '@radix-ui/react-icons';
import { Button, Dialog, Flex, Code } from '@radix-ui/themes';
import QRCode from 'react-qr-code';
import { CopyButton } from './CopyButton';

const StyledCode = styled(Code)`
  padding: var(--space-3);
  width: 100%;
  position: relative;
  word-break: break-all;
`;

const StyledDialogClose = styled(Dialog.Close)`
  position: absolute;
  top: var(--space-4);
  right: var(--space-4);
`;

export type QrDialogProps = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
  value?: string;
  title?: string;
  description?: string;
};

export const QrDialog = (props: QrDialogProps) => {
  const { isOpen, onOpenChange, title, description, value = '' } = props;

  const close = () => {
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Content maxWidth="450px" data-panel-background="translucent">
        {title ? <Dialog.Title>{title}</Dialog.Title> : null}
        {description ? (
          <Dialog.Description size="2" mb="4">
            {description}
          </Dialog.Description>
        ) : null}

        <Flex direction="column" gap="4" align="center">
          <QRCode size={256} value={value} />
          <StyledCode variant="outline" size="1">
            {value}
            <CopyButton tooltip="copy" value={value} onClick={close} ml="2" />
          </StyledCode>
        </Flex>

        <Flex gap="3" mt="4" justify="end">
          <Dialog.Close>
            <Button onClick={close} variant="soft">
              Close
            </Button>
          </Dialog.Close>
        </Flex>

        <StyledDialogClose aria-label="Close">
          <Cross2Icon />
        </StyledDialogClose>
      </Dialog.Content>
    </Dialog.Root>
  );
};
