import { COMPRESS_SIGNAL_DICTIONARY_v1 } from './rtcPeerNetwork.constants';
import {
  isAnswerRTCPeerMessage,
  isOfferRTCPeerMessage,
  isRecipientsRTCPeerMessage,
  RTCPeerMessage,
  RTCPeerNetworkConfig,
  RTCPeerNetworkEvent,
  RTCPeerNetworkEventType,
} from './rtcPeerNetwork.types';
import {
  compressToBase64,
  decompressFromBase64,
  fnv1aHash,
  generateId,
  waitLocalDescription,
} from './rtcPeerNetwork.utils';

class RTCConnection {
  id: string;
  recipientId?: string;
  peer: RTCPeerConnection;
  channel?: RTCDataChannel;
  updatedAt: string;

  constructor(networkId: string, recipientId?: string, iceServers?: RTCIceServer[]) {
    this.recipientId = recipientId;
    this.id = `${networkId}-${generateId()}`;
    this.peer = new RTCPeerConnection({ iceServers });
    this.updatedAt = new Date().toISOString();
  }

  get hasLocalDescriptionOffer() {
    return this.peer.localDescription?.type === 'offer' && this.peer.localDescription?.sdp;
  }

  get hasLocalDescriptionAnswer() {
    return this.peer.localDescription?.type === 'answer' && this.peer.remoteDescription?.sdp;
  }

  get localDescriptionHash() {
    return this.peer.localDescription?.sdp ? fnv1aHash(this.peer.localDescription.sdp) : '';
  }

  get remoteDescriptionHash() {
    return this.peer.remoteDescription?.sdp ? fnv1aHash(this.peer.remoteDescription.sdp) : '';
  }

  get isDead() {
    return ['disconnected', 'failed', 'closed'].includes(this.peer.connectionState);
  }

  get isLive() {
    return this.peer.connectionState === 'connected' && this.channel?.readyState === 'open';
  }
}

export class RTCPeerNetwork extends EventTarget {
  id: string;
  channelId: string;
  connections: RTCConnection[] = [];
  private readonly iceServers?: RTCIceServer[];

  constructor(config: RTCPeerNetworkConfig = {}) {
    super();
    this.id = config.peerId || generateId();
    this.channelId = config.channelId || 'data';
    this.iceServers = config.iceServers;
  }

  get isLive() {
    return this.connections.some((c) => c.isLive);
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
          recipientId: connection.recipientId,
        },
      }),
    );
  }

  private onMessage(message: RTCPeerMessage, connection?: RTCConnection) {
    let connections: RTCConnection[];
    if (!connection) {
      connections = this.connections.filter((connection) => connection.recipientId === message.to);
    } else {
      connections = [connection];
    }
    connections.forEach((c) => {
      this.emit(c, {
        type: RTCPeerNetworkEventType.CONNECTION_MESSAGE,
        message: message,
      });
    });

    if (message.to && message.to !== this.id) {
      // forward message to recipient
      this.sendMessage(message, [message.to]);
      return;
    }
    if (isOfferRTCPeerMessage(message)) {
      this.createConnectionByRemoteOffer(message.from, message.data.offer);
      return;
    }
    if (isAnswerRTCPeerMessage(message)) {
      this.applyRemoteAnswer(message.from, message.data.offerHash, message.data.answer);
      return;
    }
    if (isRecipientsRTCPeerMessage(message)) {
      message.data.recipients.forEach((recipient) => {
        // if no connection, create a connection and send local offers
      });
      return;
    }
    // custom message
  }

  decompressMessageSource(data: string, compress = false): RTCPeerMessage | null {
    try {
      return compress
        ? decompressFromBase64(data.trim(), COMPRESS_SIGNAL_DICTIONARY_v1)
        : JSON.parse(data);
    } catch (_error) {
      return null;
    }
  }

  getConnectionById(id: string) {
    const c = this.connections.find((c) => c.id === id);
    if (!c) {
      return null;
    }
    return c;
  }

  closeConnection(c: RTCConnection) {
    this.emit(c, {
      type: RTCPeerNetworkEventType.CONNECTION_CLOSED,
    });
    if (c.peer.connectionState !== 'closed') {
      c.peer.close();
    }
    this.connections = this.connections.filter((connection) => connection.id !== c.id);
  }

  closeConnectionById(id: string) {
    const c = this.getConnectionById(id);
    if (!c) {
      return;
    }
    this.closeConnection(c);
  }

  createConnection(recipientId?: string) {
    const c = new RTCConnection(this.id, recipientId, this.iceServers);

    c.channel = c.peer.createDataChannel(this.channelId);
    c.channel.onmessage = (event) => {
      const message = this.decompressMessageSource(event.data);
      if (message) {
        this.onMessage(message, c);
      }
    };
    c.channel.onopen = () => {
      this.emit(c, {
        type: RTCPeerNetworkEventType.CHANNEL_OPENED,
      });
    };
    c.channel.onclose = () => {
      this.emit(c, {
        type: RTCPeerNetworkEventType.CHANNEL_CLOSED,
      });
    };

    c.peer.onconnectionstatechange = () => {
      if (c.isDead) {
        this.closeConnection(c);
        return;
      }
      if (c.recipientId && c.peer.connectionState === 'connected') {
        // send recipients
      }
      this.emit(c, {
        type: RTCPeerNetworkEventType.CONNECTION_CHANGED,
      });
    };

    c.peer.oniceconnectionstatechange =
      c.peer.onicegatheringstatechange =
      c.peer.onsignalingstatechange =
        () => {
          if (c.isDead) {
            this.closeConnection(c);
            return;
          }
          this.emit(c, {
            type: RTCPeerNetworkEventType.CONNECTION_CHANGED,
          });
        };

    this.emit(c, {
      type: RTCPeerNetworkEventType.CONNECTION_CREATED,
    });

    this.connections.push(c);
    return c;
  }

  async createConnectionWithLocalOffer(recipientId?: string): Promise<string> {
    try {
      const c = this.createConnection(recipientId);
      const offer = await c.peer.createOffer();
      await c.peer.setLocalDescription(offer);
      const offerSdp = await waitLocalDescription(c.peer);

      this.emit(c, {
        type: RTCPeerNetworkEventType.CONNECTION_CREATED_WITH_LOCAL_OFFER,
      });

      return offerSdp;
    } catch (_error) {
      return '';
    }
  }

  async createConnectionByRemoteOffer(recipientId: string, offerSdp: string): Promise<string> {
    try {
      const c = this.createConnection(recipientId);
      const offer = new RTCSessionDescription({ type: 'offer', sdp: offerSdp });
      await c.peer.setRemoteDescription(offer);
      const answer = await c.peer.createAnswer();
      await c.peer.setLocalDescription(answer);
      const answerSdp = await waitLocalDescription(c.peer);

      this.emit(c, {
        type: RTCPeerNetworkEventType.CONNECTION_CREATED_BY_REMOTE_OFFER,
      });

      return answerSdp;
    } catch (_error) {
      return '';
    }
  }

  async applyRemoteAnswer(
    recipientId: string,
    offerHash: string,
    answerSdp: string,
  ): Promise<boolean> {
    const c = this.connections.find(
      (c) => c.hasLocalDescriptionOffer && c.localDescriptionHash === offerHash,
    );
    if (!c) return false;

    c.recipientId = recipientId;
    const answer = new RTCSessionDescription({ type: 'answer', sdp: answerSdp });
    await c.peer.setRemoteDescription(answer);

    this.emit(c, {
      type: RTCPeerNetworkEventType.CONNECTION_APPLIED_REMOTE_ANSWER,
    });

    return true;
  }

  getSignalMessage(c: RTCConnection, compress = false): string {
    if (!c.peer.localDescription?.sdp) return '';

    const message = {
      from: this.id,
      data: {} as Record<string, string>,
    };

    if (c.hasLocalDescriptionOffer) {
      message.data.offer = c.peer.localDescription.sdp;
    } else if (c.hasLocalDescriptionAnswer) {
      message.data.answer = c.peer.localDescription.sdp;
      message.data.offerHash = c.remoteDescriptionHash;
    } else {
      return '';
    }

    const str = JSON.stringify(message);
    return compress ? compressToBase64(str, COMPRESS_SIGNAL_DICTIONARY_v1) : str;
  }

  dropMessageSource(data: string, compress = false) {
    const message = this.decompressMessageSource(data, compress);
    if (!message) {
      return;
    }
    this.onMessage(message);
  }

  sendMessage(message: Partial<RTCPeerMessage>, recipientIds?: string[]) {
    (recipientIds || [message.to]).filter(Boolean).forEach((recipientId) => {
      const c = this.connections.find((c) => c.recipientId === recipientId);
      if (!c || c.channel?.readyState !== 'open') {
        return;
      }
      c.channel.send(
        JSON.stringify({
          to: recipientId,
          from: message.from || this.id,
          data: message.data || {},
        }),
      );
    });
  }
}
