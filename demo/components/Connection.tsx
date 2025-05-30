import { ChatBubbleIcon, ReaderIcon, TrashIcon } from '@radix-ui/react-icons';
import { Box, Card, Flex, IconButton, ScrollArea, Tooltip, Text } from '@radix-ui/themes';
import React from 'react';
import { BlobImage } from './BlobImage';
import { Details } from './Details';
import { ImageButton } from './ImageButton';
import { InputWithButton } from './InputWithButton';
import { RtcNetworkEventType } from '@/rtcEventListener';
import { useRtcNetworkMessageHistory } from '@/rtcNetworkProvider';

const dateOptions: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
};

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
    padding: 'var(--space-3)',
    paddingRight: 'var(--space-5)',
  },
  flex1: {
    flex: 1,
  },
} as const satisfies Record<string, React.CSSProperties>;

type ConnectionProps = {
  id: string;
  recipientId?: string;
  connectionState?: string;
  signalingState?: string;
  localDescriptionHash?: string;
  onClose: (id: string) => void;
  onShowSignalMessage?: (id: string) => void;
  onSendMessage?: (id: string, value: string) => void;
  onSendFile?: (id: string, file: File) => void;
};

export const Connection = (props: ConnectionProps) => {
  const {
    id,
    recipientId = '-',
    connectionState,
    signalingState,
    onClose,
    onShowSignalMessage,
    onSendMessage,
    onSendFile,
  } = props;

  const messageHistory = useRtcNetworkMessageHistory(id);

  const close = () => {
    onClose(id);
  };

  const showSignalMessage = () => {
    onShowSignalMessage?.(id);
  };

  const sendMessage = (value: string) => {
    onSendMessage?.(id, value);
  };

  const sendFile = (file: File) => {
    onSendFile?.(id, file);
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
              { label: 'Recipient', value: recipientId },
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
                  <Text mb="3" key={`${event.eventDate}-${event.type}-${id}`} size="1" as="div">
                    <code
                      style={{
                        wordBreak: 'break-word',
                        display: 'block',
                        textAlign:
                          event.type === RtcNetworkEventType.MESSAGE_SENT_DATA ? 'right' : 'left',
                      }}
                    >
                      <b>
                        {event.type === RtcNetworkEventType.MESSAGE_SENT_DATA
                          ? 'You'
                          : event.message?.from}
                      </b>{' '}
                      {event.eventDate.toLocaleString('de-DE', dateOptions)}
                      <br />
                      {event.message?.data instanceof File ? (
                        <BlobImage file={event.message?.data} width="150" />
                      ) : (
                        JSON.stringify(event.message?.data)
                      )}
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
              >
                {onSendFile && <ImageButton onImage={sendFile} />}
              </InputWithButton>
            )}
          </Flex>
        ) : null}
      </Flex>
    </Card>
  );
};
