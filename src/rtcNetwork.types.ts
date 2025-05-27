export type RtcNetworkConfig = {
  id?: string;
  channelId?: string;
  iceServers?: RTCIceServer[];
};

export type RtcMessage<T = unknown> = {
  from: string;
  to: string;
  data?: RtcOfferMessageData | RtcAnswerMessageData | RtcRecipientsMessageData | RtcFileMessage;
  payload?: T;
};

export type RtcOfferMessageData = { offer: string };
export type RtcOfferMessage = RtcMessage & {
  data: RtcOfferMessageData;
};

export type RtcAnswerMessageData = { answer: string; offerHash: string };
export type RtcAnswerMessage = RtcMessage & {
  data: RtcAnswerMessageData;
};

export type RtcRecipientsMessageData = { recipients: string[] };
export type RtcRecipientsMessage = RtcMessage & {
  data: RtcRecipientsMessageData;
};

export type RtcFileMessageData = {
  fileName: string;
  fileSize: number;
  fileType: string;
  fileHash: string;
  fileChunk: ArrayBuffer;
  fileChunkOffset: number;
  fileBlobUrl?: string;
};
export type RtcFileMessage = RtcMessage & {
  data: RtcFileMessageData;
};

export const isPartialRtcMessage = (message: unknown): message is Partial<RtcMessage> => {
  return (
    message !== null &&
    typeof message === 'object' &&
    (message.hasOwnProperty('to') ||
      message.hasOwnProperty('from') ||
      message.hasOwnProperty('data') ||
      message.hasOwnProperty('payload'))
  );
};

export const isOfferRtcMessage = (message: RtcMessage): message is RtcOfferMessage => {
  return typeof message.data === 'object' && message.data.hasOwnProperty('offer');
};

export const isAnswerRtcMessage = (message: RtcMessage): message is RtcAnswerMessage => {
  return (
    typeof message.data === 'object' &&
    message.data.hasOwnProperty('answer') &&
    message.data.hasOwnProperty('offerHash')
  );
};

export const isRecipientsRtcMessage = (message: RtcMessage): message is RtcRecipientsMessage => {
  return (
    typeof message.data === 'object' &&
    message.data.hasOwnProperty('recipients') &&
    Array.isArray((message.data as RtcRecipientsMessageData).recipients)
  );
};

export const isFileRtcMessage = (message: RtcMessage): message is RtcFileMessage => {
  return (
    typeof message.data === 'object' &&
    message.data.hasOwnProperty('fileName') &&
    message.data.hasOwnProperty('fileSize') &&
    message.data.hasOwnProperty('fileType') &&
    message.data.hasOwnProperty('fileHash') &&
    message.data.hasOwnProperty('fileChunk') &&
    message.data.hasOwnProperty('fileChunkOffset')
  );
};
