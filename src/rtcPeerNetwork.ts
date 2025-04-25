import {
  RTCConnection,
  RTCPeerMessage,
  RTCPeerMessageData,
  RTCPeerNetworkConfig,
  RTCPeerNetworkEvent,
  RTCPeerNetworkEventType,
} from './rtcPeerNetwork.types';
import { generateId, waitLocalDescription } from './rtcPeerNetwork.utils';

export class RTCPeerNetwork extends EventTarget {
  id: string;
  channelId: string;
  connections: RTCConnection[] = [];
  private iceServers?: RTCIceServer[];

  constructor(config: RTCPeerNetworkConfig = {}) {
    super();
    this.id = config.peerId || generateId();
    this.channelId = config.channelId || 'data';
    this.iceServers = config.iceServers;
  }

  private emit(
    connection: RTCConnection,
    eventData: Omit<RTCPeerNetworkEvent, 'id'> & { type: RTCPeerNetworkEventType },
  ) {
    connection.updatedAt = new Date().toISOString();
    this.dispatchEvent(
      new CustomEvent(eventData.type, {
        detail: {
          ...eventData,
          type: eventData.type,
          id: connection.id,
        },
      }),
    );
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
      updatedAt: new Date().toISOString(),
    };

    c.channel = c.peer.createDataChannel(this.channelId);
    c.channel.onmessage = (event) => {
      this.onIncomingMessage(JSON.parse(event.data));
    };
    c.channel.onopen = () => {
      this.emit(c, {
        type: RTCPeerNetworkEventType.CHANNEL_OPENED,
        recipientId,
      });
    };
    c.channel.onclose = () => {
      this.emit(c, {
        type: RTCPeerNetworkEventType.CHANNEL_CLOSED,
        recipientId,
      });
    };

    c.peer.onconnectionstatechange =
      c.peer.oniceconnectionstatechange =
      c.peer.onsignalingstatechange =
        () => {
          this.emit(c, {
            type: RTCPeerNetworkEventType.CONNECTION_CHANGED,
            recipientId,
          });
        };

    this.emit(c, {
      type: RTCPeerNetworkEventType.CONNECTION_CREATED,
    });

    this.connections.push(c);
    return c;
  }

  async createConnectionWithLocalOffer(): Promise<string> {
    const c = this.createConnection();
    const offer = await c.peer.createOffer();
    const sdp = await waitLocalDescription(c.peer);
    await c.peer.setLocalDescription(offer);

    this.emit(c, {
      type: RTCPeerNetworkEventType.CONNECTION_CREATED_WITH_LOCAL_OFFER,
    });

    return sdp;
  }

  async createConnectionByRemoteOffer(recipientId: string, offerSdp: string): Promise<string> {
    const c = this.createConnection(recipientId);
    const offer = new RTCSessionDescription({ type: 'offer', sdp: offerSdp });
    await c.peer.setRemoteDescription(offer);
    const answer = await c.peer.createAnswer();
    const sdp = await waitLocalDescription(c.peer);
    await c.peer.setLocalDescription(answer);

    this.emit(c, {
      type: RTCPeerNetworkEventType.CONNECTION_CREATED_BY_REMOTE_OFFER,
      recipientId,
    });

    return sdp;
  }

  async applyRemoteAnswer(id: string, recipientId: string, answerSdp: string): Promise<boolean> {
    const c = this.connections.find((c) => c.id === id);
    if (!c) return false;
    c.recipientId = recipientId;
    const answer = new RTCSessionDescription({ type: 'answer', sdp: answerSdp });
    await c.peer.setRemoteDescription(answer);

    this.emit(c, {
      type: RTCPeerNetworkEventType.APPLY_REMOTE_ANSWER,
      recipientId,
    });

    return true;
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
