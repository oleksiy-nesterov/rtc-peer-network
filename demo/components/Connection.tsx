import { LinkBreak2Icon } from '@radix-ui/react-icons';
import { Card, Flex, IconButton, Tooltip } from '@radix-ui/themes';
import { CopyButton } from './CopyButton';
import { Details } from './Details';

type ConnectionProps = {
  id: string;
  recipientId?: string;
  connectionState?: string;
  signalingState?: string;
  localSdpMessage?: string;
  onClose: (id: string) => void;
};

export const Connection = (props: ConnectionProps) => {
  const { id, recipientId, connectionState, signalingState, localSdpMessage, onClose } = props;

  const close = () => {
    onClose(id);
  };

  return (
    <Card size="2" variant="classic">
      <Flex justify="between" align="start" gap="3" p="3">
        <Details
          items={[
            { label: 'Id', value: id },
            { label: 'Recipient Id', value: recipientId || '-' },
            { label: 'State', value: connectionState },
            {
              label: 'Signal',
              value: (
                <>
                  {signalingState}
                  {localSdpMessage ? (
                    <CopyButton
                      tooltip={`Copy connection ${signalingState === 'have-local-offer' ? 'offer' : 'answer'}`}
                      value={localSdpMessage}
                      ml="2"
                    />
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
