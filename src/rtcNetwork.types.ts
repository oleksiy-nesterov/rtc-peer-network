export type RtcNetworkConfig = {
  id?: string;
  channelId?: string;
  iceServers?: RTCIceServer[];
};

export type RtcMessage<T = unknown> = {
  from: string;
  to: string;
  meta?: RtcOfferMessageMeta | RtcAnswerMessageMeta | RtcRecipientsMessageMeta | RtcFileMessageMeta;
  data?: T | File;
};

export type RtcOfferMessageMeta = { offer: string };
export type RtcOfferMessage = RtcMessage & {
  meta: RtcOfferMessageMeta;
};

export type RtcAnswerMessageMeta = { answer: string; offerHash: string };
export type RtcAnswerMessage = RtcMessage & {
  meta: RtcAnswerMessageMeta;
};

export type RtcRecipientsMessageMeta = { recipients: string[] };
export type RtcRecipientsMessage = RtcMessage & {
  meta: RtcRecipientsMessageMeta;
};

export type RtcFileMessageData = {
  fileName: string;
  fileSize: number;
  fileType: string;
  fileHash: string;
  fileChunk: ArrayBuffer;
  fileChunkOffset: number;
};
export type RtcFileMessageMeta = RtcMessage & {
  meta: RtcFileMessageData;
};

export const isPartialRtcMessage = (message: unknown): message is Partial<RtcMessage> => {
  return (
    message !== null &&
    typeof message === 'object' &&
    (message.hasOwnProperty('to') ||
      message.hasOwnProperty('from') ||
      message.hasOwnProperty('meta') ||
      message.hasOwnProperty('data'))
  );
};

export const isOfferRtcMessage = (message: RtcMessage): message is RtcOfferMessage => {
  return typeof message.meta === 'object' && message.meta.hasOwnProperty('offer');
};

export const isAnswerRtcMessage = (message: RtcMessage): message is RtcAnswerMessage => {
  return (
    typeof message.meta === 'object' &&
    message.meta.hasOwnProperty('answer') &&
    message.meta.hasOwnProperty('offerHash')
  );
};

export const isRecipientsRtcMessage = (message: RtcMessage): message is RtcRecipientsMessage => {
  return (
    typeof message.meta === 'object' &&
    message.meta.hasOwnProperty('recipients') &&
    Array.isArray((message.meta as RtcRecipientsMessageMeta).recipients)
  );
};

export const isFileRtcMessage = (message: RtcMessage): message is RtcFileMessageMeta => {
  return (
    typeof message.meta === 'object' &&
    message.meta.hasOwnProperty('fileName') &&
    message.meta.hasOwnProperty('fileSize') &&
    message.meta.hasOwnProperty('fileType') &&
    message.meta.hasOwnProperty('fileHash') &&
    message.meta.hasOwnProperty('fileChunk') &&
    message.meta.hasOwnProperty('fileChunkOffset')
  );
};

export type RtcFileTransfer = {
  size: number;
  buffers: ArrayBuffer[];
  timeoutId?: ReturnType<typeof setTimeout>;
};
