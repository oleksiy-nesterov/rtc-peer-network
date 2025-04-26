import { CopyIcon, LinkBreak2Icon, MoonIcon } from '@radix-ui/react-icons';
import { Card, Flex, IconButton, Tooltip } from '@radix-ui/themes';
import { Details } from './Details';

type ConnectionProps = {
  id: string;
  recipientId?: string;
  connectionState?: string;
  signalingState?: string;
  onClose: (id: string) => void;
  onOfferCopy: (id: string) => void;
};

export const Connection = (props: ConnectionProps) => {
  const { id, recipientId, connectionState, signalingState, onClose, onOfferCopy } = props;

  const close = () => {
    onClose(id);
  };

  const copyOffer = () => {
    onOfferCopy(id);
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
                  {signalingState === 'have-local-offer' ? (
                    <Tooltip content="Copy connection offer">
                      <IconButton variant="ghost" radius="full" ml="3" onClick={copyOffer}>
                        <CopyIcon />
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
