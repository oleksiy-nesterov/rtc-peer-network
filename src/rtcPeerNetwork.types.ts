export type RTCPeerNetworkConfig = {
  peerId?: string;
  channelId?: string;
  iceServers?: RTCIceServer[];
};

export type RTCPeer = {
  id: string;
  recipientId?: string;
  connection: RTCPeerConnection;
  channel?: RTCDataChannel;
};

export type RTCPeerMessageData = {
  type: 'data' | 'offer' | 'answer';
  data: string;
};

export type RTCPeerMessage = {
  id: string;
  from: string;
  to: string;
} & RTCPeerMessageData;
