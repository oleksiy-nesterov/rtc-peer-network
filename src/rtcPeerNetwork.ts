import {
  RTCPeer,
  RTCPeerMessage,
  RTCPeerMessageData,
  RTCPeerNetworkConfig,
} from './rtcPeerNetwork.types';
import { generateId, waitLocalDescription } from './rtcPeerNetwork.utils';

export class RTCPeerNetwork {
  id: string;
  channelId: string;
  peers: RTCPeer[];
  private iceServers?: RTCIceServer[];

  constructor(config: RTCPeerNetworkConfig = {}) {
    this.id = config.peerId || generateId();
    this.channelId = config.channelId || 'data';
    this.peers = [];
    this.iceServers = config.iceServers;
  }

  private log(message: string) {
    console.log(`[${this.id}] ${message}`);
  }

  private onMessage(message: RTCPeerMessage) {
    console.log(`Received message from ${message.from}:`, message);
  }

  private onIncomingMessage(message: RTCPeerMessage) {
    if (message.to && !message.to.includes(this.id)) {
      return;
    }
    this.onMessage(message);
  }

  createConnection(remotePeerId?: string) {
    const pc: RTCPeer = {
      id: `${this.id}-${generateId()}`,
      recipientId: remotePeerId,
      connection: new RTCPeerConnection({ iceServers: this.iceServers }),
    };

    pc.channel = pc.connection.createDataChannel(this.channelId);
    pc.channel.onmessage = (event) => {
      this.onIncomingMessage(JSON.parse(event.data));
    };
    pc.channel.onopen = () => {
      this.log(remotePeerId ? `Channel with ${remotePeerId} is OPEN` : 'Channel is OPEN');
    };
    pc.channel.onopen = () => {
      this.log(remotePeerId ? `Channel with ${remotePeerId} is CLOSED` : 'Channel is CLOSED');
    };

    this.peers.push(pc);
    return pc;
  }

  async createConnectionWithLocalOffer(): Promise<string> {
    const pc = this.createConnection();
    const offer = await pc.connection.createOffer();
    const promise = waitLocalDescription(pc.connection);
    await pc.connection.setLocalDescription(offer);
    return promise;
  }

  async createConnectionByRemoteOffer(remotePeerId: string, offerSdp: string): Promise<string> {
    const pc = this.createConnection(remotePeerId);
    const offer = new RTCSessionDescription({ type: 'offer', sdp: offerSdp });
    await pc.connection.setRemoteDescription(offer);
    const answer = await pc.connection.createAnswer();
    const promise = waitLocalDescription(pc.connection);
    await pc.connection.setLocalDescription(answer);
    return promise;
  }

  async applyRemoteAnswer(id: string, remotePeerId: string, answerSdp: string) {
    const pc = this.peers.find((pc) => pc.id === id);
    if (!pc) return null;

    pc.recipientId = remotePeerId;
    const answer = new RTCSessionDescription({ type: 'answer', sdp: answerSdp });
    return pc.connection.setRemoteDescription(answer);
  }

  sendMessage(
    message: RTCPeerMessageData,
    recipientIds?: string[],
    excludeRecipientIds?: string[],
  ) {
    this.peers.forEach((pc) => {
      if (!pc.recipientId) {
        return;
      }
      if (!pc.channel || pc.channel.readyState !== 'open') {
        return;
      }
      if (recipientIds?.length && !recipientIds.includes(pc.recipientId)) {
        return;
      }
      if (excludeRecipientIds?.length && excludeRecipientIds.includes(pc.recipientId)) {
        return;
      }
      pc.channel.send(
        JSON.stringify({
          id: pc.id,
          from: this.id,
          to: pc.recipientId,
          ...message,
        }),
      );
    });
  }
}
