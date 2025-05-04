import styled from '@emotion/styled';
import { CodeIcon, LinkBreak2Icon } from '@radix-ui/react-icons';
import { Card, Flex, IconButton, ScrollArea, Tooltip } from '@radix-ui/themes';
import { Details } from './Details';

const StyledIconButton = styled(IconButton)`
  position: absolute;
  right: var(--space-4);
  top: var(--space-4);
`;

const StyledScrollArea = styled(ScrollArea)`
  background-color: var(--accent-3);
  color: var(--accent-11);
  padding: var(--space-2);
  font-size: var(--font-size-2);
  border-radius: var(--radius-2);
  flex: 1;
  height: 100px;
  min-height: 100px;
  box-sizing: border-box;
`;

type ConnectionProps = {
  id: string;
  senderId?: string;
  recipientId?: string;
  connectionState?: string;
  signalingState?: string;
  localDescriptionHash?: string;
  onClose: (id: string) => void;
  onShowSignalMessage?: (id: string) => void;
};

export const Connection = (props: ConnectionProps) => {
  const {
    id,
    senderId,
    recipientId,
    connectionState,
    signalingState,
    onClose,
    onShowSignalMessage,
  } = props;

  const close = () => {
    onClose(id);
  };

  const showSignalMessage = () => {
    onShowSignalMessage?.(id);
  };

  return (
    <Card size="2" variant="surface">
      <Flex direction={{ initial: 'column', sm: 'row' }} gap="5" p="2">
        <Details
          items={[
            { label: 'Connection Id', value: id },
            { label: 'Sender Id', value: senderId || '-' },
            { label: 'Recipient Id', value: recipientId || '-' },
            { label: 'State', value: connectionState },
            {
              label: 'Signal',
              value: (
                <>
                  {signalingState}
                  {onShowSignalMessage ? (
                    <Tooltip content="Show signal message">
                      <IconButton
                        ml="2"
                        tabIndex={-1}
                        variant="ghost"
                        radius="full"
                        onClick={showSignalMessage}
                      >
                        <CodeIcon />
                      </IconButton>
                    </Tooltip>
                  ) : null}
                </>
              ),
            },
          ]}
        />
        {connectionState === 'connected' ? (
          <StyledScrollArea type="always" scrollbars="vertical" mt={{ sm: '5' }}>
            ...
          </StyledScrollArea>
        ) : null}
      </Flex>
      <Tooltip content="Close connection">
        <StyledIconButton variant="ghost" radius="full" ml="3" onClick={close}>
          <LinkBreak2Icon />
        </StyledIconButton>
      </Tooltip>
    </Card>
  );
};
