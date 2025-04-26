export type RTCPeerNetworkConfig = {
  peerId?: string;
  channelId?: string;
  iceServers?: RTCIceServer[];
};

export type RTCConnection = {
  id: string;
  recipientId?: string;
  peer: RTCPeerConnection;
  channel?: RTCDataChannel;
  updatedAt?: string;
};

export type RTCPeerMessageData = {
  type: 'data' | 'offer' | 'answer';
  data: string;
};

export type RTCPeerMessage = {
  connectionId: string;
  from: string;
  to: string;
} & RTCPeerMessageData;

export enum RTCPeerNetworkEventType {
  CONNECTION_CHANGED = 'connection-changed',
  CONNECTION_REMOVED = 'connection-removed',
  CONNECTION_CREATED = 'connection-created',
  CONNECTION_CREATED_WITH_LOCAL_OFFER = 'connection-created-with-local-offer',
  CONNECTION_CREATED_BY_REMOTE_OFFER = 'connection-created-by-remote-offer',
  APPLY_REMOTE_ANSWER = 'apply-remote-answer',
  CHANNEL_OPENED = 'channel-opened',
  CHANNEL_CLOSED = 'channel-closed',
}

export type RTCPeerNetworkEvent = {
  type: RTCPeerNetworkEventType;
  id: string;
  recipientId?: string;
};
