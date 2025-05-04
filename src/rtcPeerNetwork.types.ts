export type RTCPeerNetworkConfig = {
  peerId?: string;
  channelId?: string;
  iceServers?: RTCIceServer[];
};

export type RTCPeerMessage = {
  from: string;
  to: string;
  data?: Record<string, unknown>;
  payload?: unknown;
};

export type RTCPeerOfferMessage = RTCPeerMessage & {
  data: { offer: string };
};

export type RTCPeerAnswerMessage = RTCPeerMessage & {
  data: { answer: string; offerHash: string };
};

export type RTCPeerRecipientsMessage = RTCPeerMessage & {
  data: { recipients: string[] };
};

export const isOfferRTCPeerMessage = (message: RTCPeerMessage): message is RTCPeerOfferMessage => {
  return typeof message.data === 'object' && typeof message.data.offer === 'string';
};

export const isAnswerRTCPeerMessage = (
  message: RTCPeerMessage,
): message is RTCPeerAnswerMessage => {
  return (
    typeof message.data === 'object' &&
    typeof message.data.answer === 'string' &&
    typeof message.data.offerHash === 'string'
  );
};

export const isRecipientsRTCPeerMessage = (
  message: RTCPeerMessage,
): message is RTCPeerRecipientsMessage => {
  return (
    typeof message.data === 'object' &&
    Array.isArray(message.data.recipients) &&
    message.data.recipients.every((item) => typeof item === 'string')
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
  CHANNEL_OPENED = 'channel-opened',
  CHANNEL_CLOSED = 'channel-closed',
}

export type RTCPeerNetworkEvent = {
  type: RTCPeerNetworkEventType;
  id: string;
  recipientId?: string;
  message?: RTCPeerMessage;
};
