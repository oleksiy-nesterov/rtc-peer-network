import { CodeIcon, LinkBreak2Icon } from '@radix-ui/react-icons';
import { Card, Flex, IconButton, Tooltip } from '@radix-ui/themes';
import { Details } from './Details';

type ConnectionProps = {
  id: string;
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
    recipientId,
    connectionState,
    signalingState,
    localDescriptionHash,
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
      <Flex justify="between" align="start" gap="3" p="3">
        <Details
          items={[
            { label: 'Id', value: id },
            { label: 'Recipient Id', value: recipientId || '-' },
            { label: 'Local Description Hash', value: localDescriptionHash || '-' },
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
        <Tooltip content="Close connection">
          <IconButton variant="ghost" radius="full" ml="3" onClick={close}>
            <LinkBreak2Icon />
          </IconButton>
        </Tooltip>
      </Flex>
    </Card>
  );
};
