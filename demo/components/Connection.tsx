import { ChatBubbleIcon, ReaderIcon, TrashIcon } from '@radix-ui/react-icons';
import { Box, Card, Flex, IconButton, ScrollArea, Tooltip, Text } from '@radix-ui/themes';
import { Details } from './Details';
import { InputWithButton } from './InputWithButton';
import { useRTCPeerNetworkMessageHistory } from '@/rtcPeerNetworkProvider';

const styles = {
  container: {
    resize: 'vertical',
    overflow: 'auto',
  },
  scrollArea: {
    backgroundColor: 'var(--accent-3)',
    color: 'var(--accent-11)',
    fontSize: 'var(--font-size-2)',
    borderRadius: 'var(--radius-2)',
    flex: 1,
    boxSizing: 'border-box',
  },
  flex1: {
    flex: 1,
  },
} as const satisfies Record<string, React.CSSProperties>;

type ConnectionProps = {
  id: string;
  senderId?: string;
  recipientId?: string;
  connectionState?: string;
  signalingState?: string;
  localDescriptionHash?: string;
  onClose: (id: string) => void;
  onShowSignalMessage?: (id: string) => void;
  onSendMessage?: (id: string, value: string) => void;
};

export const Connection = (props: ConnectionProps) => {
  const {
    id,
    senderId = '-',
    recipientId = '-',
    connectionState,
    signalingState,
    onClose,
    onShowSignalMessage,
    onSendMessage,
  } = props;

  const messageHistory = useRTCPeerNetworkMessageHistory(id);

  const close = () => {
    onClose(id);
  };

  const showSignalMessage = () => {
    onShowSignalMessage?.(id);
  };

  const sendMessage = (value: string) => {
    onSendMessage?.(id, value);
  };

  return (
    <Card size="2" variant="surface">
      <Flex
        direction={{ initial: 'column', sm: 'row' }}
        minHeight={{ initial: '320px', sm: '190px' }}
        gap="5"
        p="4"
        m="-4"
        style={styles.container}
      >
        <Box>
          <Details
            items={[
              { label: 'Connection Id', value: id },
              { label: 'Sender Id', value: senderId },
              { label: 'Recipient Id', value: recipientId },
              {
                label: 'State',
                value: (
                  <>
                    {connectionState}
                    <Tooltip content="Close connection">
                      <IconButton
                        ml="2"
                        tabIndex={-1}
                        variant="ghost"
                        radius="full"
                        onClick={close}
                      >
                        <TrashIcon />
                      </IconButton>
                    </Tooltip>
                  </>
                ),
              },
              {
                label: 'Signal',
                value: (
                  <>
                    {signalingState}
                    {onShowSignalMessage && connectionState !== 'connected' ? (
                      <Tooltip content="Show signal message">
                        <IconButton
                          ml="2"
                          tabIndex={-1}
                          variant="ghost"
                          radius="full"
                          onClick={showSignalMessage}
                        >
                          <ReaderIcon />
                        </IconButton>
                      </Tooltip>
                    ) : null}
                  </>
                ),
              },
            ]}
          />
        </Box>
        {connectionState === 'connected' ? (
          <Flex direction="column" gap="2" style={styles.flex1}>
            <ScrollArea type="always" scrollbars="vertical" style={styles.scrollArea}>
              {messageHistory
                .slice()
                .reverse()
                .map((event) => (
                  <Text key={`${event.eventDate}-${event.type}-${id}`} size="1" as="div">
                    <code>
                      {event.eventDate} {JSON.stringify(event.message?.payload)}
                    </code>
                  </Text>
                ))}
            </ScrollArea>
            {onSendMessage && (
              <InputWithButton
                onInput={sendMessage}
                placeholder="Enter message..."
                buttonLabel="Send"
                icon={<ChatBubbleIcon />}
              />
            )}
          </Flex>
        ) : null}
      </Flex>
    </Card>
  );
};
