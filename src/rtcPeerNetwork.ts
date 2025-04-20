import {
  RTCConnection,
  RTCPeerMessage,
  RTCPeerMessageData,
  RTCPeerNetworkConfig,
} from './rtcPeerNetwork.types';
import { generateId, waitLocalDescription } from './rtcPeerNetwork.utils';

export class RTCPeerNetwork {
  id: string;
  channelId: string;
  connections: RTCConnection[] = [];
  private iceServers?: RTCIceServer[];

  constructor(config: RTCPeerNetworkConfig = {}) {
    this.id = config.peerId || generateId();
    this.channelId = config.channelId || 'data';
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

  createConnection(recipientId?: string) {
    const c: RTCConnection = {
      recipientId,
      id: `${this.id}-${generateId()}`,
      peer: new RTCPeerConnection({ iceServers: this.iceServers }),
    };

    c.channel = c.peer.createDataChannel(this.channelId);
    c.channel.onmessage = (event) => {
      this.onIncomingMessage(JSON.parse(event.data));
    };
    c.channel.onopen = () => {
      this.log(recipientId ? `Channel with ${recipientId} is OPEN` : 'Channel is OPEN');
    };
    c.channel.onopen = () => {
      this.log(recipientId ? `Channel with ${recipientId} is CLOSED` : 'Channel is CLOSED');
    };

    this.connections.push(c);
    return c;
  }

  async createConnectionWithLocalOffer(): Promise<string> {
    const c = this.createConnection();
    const offer = await c.peer.createOffer();
    const promise = waitLocalDescription(c.peer);
    await c.peer.setLocalDescription(offer);
    return promise;
  }

  async createConnectionByRemoteOffer(recipientId: string, offerSdp: string): Promise<string> {
    const c = this.createConnection(recipientId);
    const offer = new RTCSessionDescription({ type: 'offer', sdp: offerSdp });
    await c.peer.setRemoteDescription(offer);
    const answer = await c.peer.createAnswer();
    const promise = waitLocalDescription(c.peer);
    await c.peer.setLocalDescription(answer);
    return promise;
  }

  async applyRemoteAnswer(id: string, recipientId: string, answerSdp: string) {
    const c = this.connections.find((c) => c.id === id);
    if (!c) return null;
    c.recipientId = recipientId;
    const answer = new RTCSessionDescription({ type: 'answer', sdp: answerSdp });
    return c.peer.setRemoteDescription(answer);
  }

  sendMessage(
    message: RTCPeerMessageData,
    recipientIds?: string[],
    excludeRecipientIds?: string[],
  ) {
    this.connections.forEach((c) => {
      if (!c.recipientId) {
        return;
      }
      if (!c.channel || c.channel.readyState !== 'open') {
        return;
      }
      if (recipientIds?.length && !recipientIds.includes(c.recipientId)) {
        return;
      }
      if (excludeRecipientIds?.length && excludeRecipientIds.includes(c.recipientId)) {
        return;
      }
      c.channel.send(
        JSON.stringify({
          connectionId: c.id,
          from: this.id,
          to: c.recipientId,
          ...message,
        }),
      );
    });
  }
}
