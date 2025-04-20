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
