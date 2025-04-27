import { COMPRESS_SIGNAL_DICTIONARY_v1 } from './rtcPeerNetwork.constants';
import {
  RTCConnection,
  RTCPeerMessage,
  RTCPeerNetworkConfig,
  RTCPeerNetworkEvent,
  RTCPeerNetworkEventType,
} from './rtcPeerNetwork.types';
import {
  compressToBase64,
  fnv1aHash,
  generateId,
  waitLocalDescription,
} from './rtcPeerNetwork.utils';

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

  getConnectionById(id: string) {
    const c = this.connections.find((c) => c.id === id);
    if (!c) {
      return null;
    }
    return c;
  }

  removeConnection(c: RTCConnection) {
    this.emit(c, {
      type: RTCPeerNetworkEventType.CONNECTION_REMOVED,
    });
    if (c.peer.connectionState !== 'closed') {
      c.peer.close();
    }
    this.connections = this.connections.filter((connection) => connection.id !== c.id);
  }

  closeConnection(id: string) {
    const c = this.getConnectionById(id);
    if (!c) {
      return;
    }
    this.removeConnection(c);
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
      c.peer.onicegatheringstatechange =
      c.peer.onsignalingstatechange =
        () => {
          if (['disconnected', 'failed', 'closed'].includes(c.peer.connectionState)) {
            this.removeConnection(c);
            return;
          }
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
    try {
      const c = this.createConnection();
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
        recipientId,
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
      (c) =>
        c.peer.localDescription?.type === 'offer' &&
        fnv1aHash(c.peer.localDescription.sdp) === offerHash,
    );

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

  getSignalMessage(c: RTCConnection): string {
    if (!c.peer.localDescription?.sdp) return '';

    const message: Omit<RTCPeerMessage, 'to'> = {
      from: this.id,
      data: {},
    };

    if (c.peer.localDescription.type === 'offer') {
      message.data.offer = c.peer.localDescription.sdp;
    } else if (c.peer.localDescription.type === 'answer' && c.peer.remoteDescription?.sdp) {
      message.data.answer = c.peer.localDescription.sdp;
      message.data.offerHash = fnv1aHash(c.peer.remoteDescription.sdp);
    } else {
      return '';
    }

    const str = JSON.stringify(message);

    console.log(0, str.length, str);

    const v1 = compressToBase64(str, COMPRESS_SIGNAL_DICTIONARY_v1);
    console.log(1, v1.length, v1);

    return str;
  }

  sendMessage(message: Omit<RTCPeerMessage, 'from' | 'to'>, recipientIds?: string[]) {
    this.connections.forEach((c) => {
      if (!c.channel || c.channel.readyState !== 'open') {
        return;
      }
      if (recipientIds?.length && c.recipientId && !recipientIds.includes(c.recipientId)) {
        return;
      }
      c.channel.send(
        JSON.stringify({
          from: this.id,
          to: c.recipientId,
          ...message,
        }),
      );
    });
  }
}
