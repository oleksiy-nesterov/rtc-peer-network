export type RtcNetworkConfig = {
  id?: string;
  disableRecipientSharing?: boolean;
  iceServers?: RTCIceServer[];
};

export type RtcSignalEncoding = 'base64' | 'base45';

export type RtcMessage<T = unknown> = {
  from: string;
  to: string;
  meta?: RtcOfferMessageMeta | RtcAnswerMessageMeta | RtcRecipientsMessageMeta | RtcFileMessageMeta;
  data?: T | File;
};

type RtcFailure<Reason extends string> = {
  reason: Reason;
  error?: unknown;
};

export type RtcSendResult =
  | { ok: true }
  | ({ ok: false } & RtcFailure<
      'channel-not-open' | 'recipient-not-set' | 'send-failed' | 'read-failed'
    >);

export type RtcReceiveFailure = RtcFailure<
  'invalid-message' | 'invalid-file-chunk' | 'file-checksum-mismatch' | 'file-timeout'
> & {
  fileName?: string;
  fileTransferId?: string;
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

export type RtcFileMessageMeta = {
  fileTransferId?: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  fileHash: string;
  fileChunk: ArrayBuffer | Uint8Array;
  fileChunkOffset: number;
};
export type RtcFileMessage = RtcMessage & {
  meta: RtcFileMessageMeta;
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

export const isFileRtcMessage = (message: RtcMessage): message is RtcFileMessage => {
  return (
    !!message.meta &&
    (Object.hasOwn(message.meta, 'fileTransferId') ||
      Object.hasOwn(message.meta, 'fileChunk') ||
      Object.hasOwn(message.meta, 'fileChunkOffset'))
  );
};

export type RtcFileTransfer = {
  fileName: string;
  fileSize: number;
  fileType: string;
  fileHash: string;
  size: number;
  checksum: number;
  buffers: Uint8Array<ArrayBuffer>[];
  timeoutId?: ReturnType<typeof setTimeout>;
};
