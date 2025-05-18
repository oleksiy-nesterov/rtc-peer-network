export type RTCPeerNetworkConfig = {
  peerId?: string;
  channelId?: string;
  iceServers?: RTCIceServer[];
};

export type RTCPeerMessage<T = unknown> = {
  from: string;
  to: string;
  data?: RTCPeerOfferMessageData | RTCPeerAnswerMessageData | RTCPeerRecipientsMessageData;
  payload?: T;
};

export type RTCPeerOfferMessageData = { offer: string };
export type RTCPeerOfferMessage = RTCPeerMessage & {
  data: RTCPeerOfferMessageData;
};

export type RTCPeerAnswerMessageData = { answer: string; offerHash: string };
export type RTCPeerAnswerMessage = RTCPeerMessage & {
  data: RTCPeerAnswerMessageData;
};

export type RTCPeerRecipientsMessageData = { recipients: string[] };
export type RTCPeerRecipientsMessage = RTCPeerMessage & {
  data: RTCPeerRecipientsMessageData;
};

export const isPartialRTCPeerMessage = (message: unknown): message is Partial<RTCPeerMessage> => {
  return (
    message !== null &&
    typeof message === 'object' &&
    (message.hasOwnProperty('to') ||
      message.hasOwnProperty('from') ||
      message.hasOwnProperty('data') ||
      message.hasOwnProperty('payload'))
  );
};

export const isOfferRTCPeerMessage = (message: RTCPeerMessage): message is RTCPeerOfferMessage => {
  return typeof message.data === 'object' && message.data.hasOwnProperty('offer');
};

export const isAnswerRTCPeerMessage = (
  message: RTCPeerMessage,
): message is RTCPeerAnswerMessage => {
  return (
    typeof message.data === 'object' &&
    message.data.hasOwnProperty('answer') &&
    message.data.hasOwnProperty('offerHash')
  );
};

export const isRecipientsRTCPeerMessage = (
  message: RTCPeerMessage,
): message is RTCPeerRecipientsMessage => {
  return (
    typeof message.data === 'object' &&
    message.data.hasOwnProperty('recipients') &&
    Array.isArray((message.data as RTCPeerRecipientsMessageData).recipients)
  );
};

export enum RTCPeerNetworkEventType {
  CONNECTION_CHANGED = 'connection-changed',
  CONNECTION_CLOSED = 'connection-closed',
  CONNECTION_CREATED = 'connection-created',
  CONNECTION_CREATED_WITH_LOCAL_OFFER = 'connection-created-with-local-offer',
  CONNECTION_CREATED_BY_REMOTE_OFFER = 'connection-created-by-remote-offer',
  CONNECTION_APPLIED_REMOTE_ANSWER = 'connection-applied-remote-answer',
  CONNECTION_MESSAGE = 'connection-message',
  CONNECTION_MESSAGE_WITH_PAYLOAD = 'connection-message-with-payload',
  CHANNEL_OPENED = 'channel-opened',
  CHANNEL_CLOSED = 'channel-closed',
}

export type RTCPeerNetworkConnectionEventDetail = {
  type: RTCPeerNetworkEventType;
  connectionId: string;
  eventDate: string;
  recipientId?: string;
  message?: RTCPeerMessage;
};

export type RTCPeerNetworkConnectionEvent = CustomEvent<RTCPeerNetworkConnectionEventDetail>;
