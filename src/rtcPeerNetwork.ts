import { COMPRESS_SIGNAL_DICTIONARY_v1 } from './rtcPeerNetwork.constants';
import {
  isAnswerRTCPeerMessage,
  isOfferRTCPeerMessage,
  isPartialRTCPeerMessage,
  isRecipientsRTCPeerMessage,
  RTCPeerAnswerMessage,
  RTCPeerMessage,
  RTCPeerNetworkConfig,
  RTCPeerNetworkConnectionEvent,
  RTCPeerNetworkConnectionEventDetail,
  RTCPeerNetworkEventType,
  RTCPeerOfferMessage,
} from './rtcPeerNetwork.types';
import {
  compressToBase64,
  decompressFromBase64,
  fnv1aHash,
  generateId,
  removeTrickle,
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

  send(message: Partial<RTCPeerMessage>) {
    if (this.channel?.readyState !== 'open' || !this.recipientId) {
      return;
    }
    console.log(message);
    this.channel.send(JSON.stringify(message));
  }

  get hasLocalDescriptionOffer() {
    return this.peer.localDescription?.type === 'offer' && this.peer.localDescription?.sdp;
  }

  get hasLocalDescriptionAnswer() {
    return this.peer.localDescription?.type === 'answer' && this.peer.remoteDescription?.sdp;
  }

  get localDescriptionHash() {
    return this.peer.localDescription?.sdp
      ? fnv1aHash(removeTrickle(this.peer.localDescription.sdp))
      : '';
  }

  get remoteDescriptionHash() {
    return this.peer.remoteDescription?.sdp
      ? fnv1aHash(removeTrickle(this.peer.remoteDescription.sdp))
      : '';
  }

  get isDead() {
    return ['disconnected', 'failed', 'closed'].includes(this.peer.connectionState);
  }

  get isLive() {
    return this.peer.connectionState === 'connected' && this.channel?.readyState === 'open';
  }
}

export class RTCPeerNetwork {
  id: string;
  channelId: string;
  connections: RTCConnection[] = [];
  private eventTarget = new EventTarget();
  private readonly iceServers?: RTCIceServer[];

  constructor(config: RTCPeerNetworkConfig = {}) {
    this.id = config.peerId || generateId();
    this.channelId = config.channelId || 'dataChannel';
    this.iceServers = config.iceServers;
  }

  private listeners = new Set<{
    type: string;
    listener: (event: RTCPeerNetworkConnectionEvent) => void;
    options?: boolean | AddEventListenerOptions;
  }>();

  addEventListener(
    type: string,
    listener: (event: RTCPeerNetworkConnectionEvent) => void,
    options?: AddEventListenerOptions | boolean,
  ) {
    this.eventTarget.addEventListener(type, listener as EventListener, options);
    this.listeners.add({ type, listener, options });
  }

  removeEventListener(
    type: string,
    listener: (event: RTCPeerNetworkConnectionEvent) => void,
    options?: EventListenerOptions | boolean,
  ) {
    this.eventTarget.removeEventListener(type, listener as EventListener, options);
    this.listeners.forEach((entry) => {
      if (entry.type === type && entry.listener === listener) {
        this.listeners.delete(entry);
      }
    });
  }

  removeAllEventListeners() {
    for (const { type, listener, options } of this.listeners) {
      this.eventTarget.removeEventListener(type, listener as EventListener, options);
    }
    this.listeners.clear();
  }

  get isLive() {
    return this.connections.some((c) => c.isLive);
  }

  private emit(
    connection: RTCConnection,
    eventData: Omit<RTCPeerNetworkConnectionEventDetail, 'connectionId' | 'eventDate'>,
  ) {
    connection.updatedAt = new Date().toISOString();
    return this.eventTarget.dispatchEvent(
      new CustomEvent<RTCPeerNetworkConnectionEventDetail>(eventData.type, {
        detail: {
          ...eventData,
          type: eventData.type,
          connectionId: connection.id,
          recipientId: connection.recipientId,
          eventDate: connection.updatedAt,
        },
      }),
    );
  }

  private onMessage(message: RTCPeerMessage, connection?: RTCConnection) {
    let connections: RTCConnection[];
    if (connection) {
      connections = [connection];
    } else {
      connections = this.connections.filter((connection) => connection.recipientId === message.to);
    }
    connections.forEach((c) => {
      this.emit(c, {
        type: RTCPeerNetworkEventType.CONNECTION_MESSAGE,
        message: message,
      });
    });

    if (message.to && message.to !== this.id) {
      // forward message to recipient
      this.sendMessageToRecipients(message, [message.to]);
      return;
    }
    if (isOfferRTCPeerMessage(message)) {
      if (this.getConnectionByRecipientId(message.from)) {
        return;
      }
      this.createConnectionByRemoteOffer(message.from, message.data.offer).then((newConnection) => {
        // forward back Answer by origin connection
        if (!newConnection || !connections[0]) {
          return;
        }
        const signalMessage = this.getSignalMessage(newConnection);
        this.sendMessage(
          {
            ...signalMessage,
            to: message.from,
          },
          connections[0],
        );
      });
      return;
    }
    if (isAnswerRTCPeerMessage(message)) {
      this.applyRemoteAnswer(message.from, message.data.offerHash, message.data.answer);
      return;
    }
    if (isRecipientsRTCPeerMessage(message)) {
      message.data.recipients.forEach((recipientId) => {
        if (this.getConnectionByRecipientId(recipientId) || !connections[0]) {
          return;
        }
        // if no connection, create a connection and forward local offer
        // forward back by origin connection
        this.createConnectionWithLocalOffer().then((newConnection) => {
          if (!newConnection) {
            return;
          }
          console.log('forward back local Offer');
          const message = this.getSignalMessage(newConnection);
          this.sendMessage(
            {
              ...message,
              to: recipientId,
            },
            connections[0],
          );
        });
      });
      return;
    }
    // custom message
    connections.forEach((c) => {
      this.emit(c, {
        type: RTCPeerNetworkEventType.CONNECTION_MESSAGE_WITH_PAYLOAD,
        message: message,
      });
    });
  }

  private setupChannel(c: RTCConnection) {
    if (!c.channel) {
      c.channel = c.peer.createDataChannel(this.channelId);
    }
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
  }

  private decompressMessageSource(data: string, compress = false): RTCPeerMessage | null {
    try {
      return compress
        ? decompressFromBase64(data.trim(), COMPRESS_SIGNAL_DICTIONARY_v1)
        : JSON.parse(data);
    } catch (_error) {
      return null;
    }
  }

  get recipients() {
    return this.connections
      .filter((c) => !c.isDead)
      .map((c) => c.recipientId)
      .filter(Boolean) as string[];
  }

  getConnectionById(id: string) {
    const c = this.connections.find((c) => c.id === id);
    if (!c) {
      return null;
    }
    return c;
  }

  getConnectionByRecipientId(id: string) {
    const c = this.connections.find((c) => c.recipientId && c.recipientId === id);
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
    if (!c) return;
    this.closeConnection(c);
  }

  createConnection(recipientId?: string): RTCConnection {
    const c = new RTCConnection(this.id, recipientId, this.iceServers);

    if (!recipientId) {
      this.setupChannel(c);
    } else {
      c.peer.ondatachannel = ({ channel }) => {
        c.channel = channel;
        this.setupChannel(c);
      };
    }

    c.peer.onconnectionstatechange = () => {
      if (c.isDead) {
        this.closeConnection(c);
        return;
      }
      if (c.recipientId && c.peer.connectionState === 'connected') {
        // share recipients
        const recipients = this.recipients.filter((id) => {
          return id !== c.recipientId && id !== this.id;
        });
        if (recipients.length) {
          console.log('shared recipients', recipients);
          this.sendMessage(
            {
              data: { recipients },
            },
            c,
          );
        }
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

  async createConnectionWithLocalOffer(recipientId?: string): Promise<RTCConnection | null> {
    try {
      const c = this.createConnection(recipientId);
      const offer = await c.peer.createOffer();
      await c.peer.setLocalDescription(offer);
      await waitLocalDescription(c.peer);

      this.emit(c, {
        type: RTCPeerNetworkEventType.CONNECTION_CREATED_WITH_LOCAL_OFFER,
      });

      return c;
    } catch (_error) {
      return null;
    }
  }

  async createConnectionByRemoteOffer(
    recipientId: string,
    offerSdp: string,
  ): Promise<RTCConnection | null> {
    try {
      const c = this.createConnection(recipientId);
      const offer = new RTCSessionDescription({ type: 'offer', sdp: offerSdp });
      await c.peer.setRemoteDescription(offer);
      const answer = await c.peer.createAnswer();
      await c.peer.setLocalDescription(answer);
      await waitLocalDescription(c.peer);

      this.emit(c, {
        type: RTCPeerNetworkEventType.CONNECTION_CREATED_BY_REMOTE_OFFER,
      });

      return c;
    } catch (_error) {
      return null;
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

  getSignalMessage(
    c: RTCConnection,
  ): Omit<RTCPeerOfferMessage | RTCPeerAnswerMessage, 'to'> | null {
    if (!c.peer.localDescription?.sdp) return null;

    const message = {
      from: this.id,
      data: {} as Record<string, string>,
    };

    if (c.hasLocalDescriptionOffer) {
      message.data.offer = removeTrickle(c.peer.localDescription.sdp);
      return message as RTCPeerOfferMessage;
    } else if (c.hasLocalDescriptionAnswer) {
      message.data.answer = removeTrickle(c.peer.localDescription.sdp);
      message.data.offerHash = c.remoteDescriptionHash;
      return message as RTCPeerAnswerMessage;
    }

    return null;
  }

  getSignalMessageStr(c: RTCConnection, compress = false): string {
    const message = this.getSignalMessage(c);
    if (!message) return '';

    const str = JSON.stringify(message);
    return compress ? compressToBase64(str, COMPRESS_SIGNAL_DICTIONARY_v1) : str;
  }

  dropMessage(message: RTCPeerMessage) {
    this.onMessage(message);
  }

  dropMessageStr(data: string, compress = false) {
    const message = this.decompressMessageSource(data, compress);
    if (!message) return;
    this.dropMessage(message);
  }

  sendMessage(
    message: Partial<RTCPeerMessage> | RTCPeerMessage['payload'],
    connection: RTCConnection,
  ) {
    connection.send({
      to: isPartialRTCPeerMessage(message) && message.to ? message.to : connection.recipientId,
      from: isPartialRTCPeerMessage(message) && message.from ? message.from : this.id,
      data: isPartialRTCPeerMessage(message) ? message.data : undefined,
      payload: isPartialRTCPeerMessage(message) ? message.payload : message,
    });
  }

  sendMessageToRecipients(
    message: Partial<RTCPeerMessage> | RTCPeerMessage['payload'],
    recipientIds: string[],
  ) {
    this.connections.forEach((c) => {
      if (!c.recipientId || !recipientIds.includes(c.recipientId)) {
        return;
      }
      this.sendMessage(message, c);
    });
  }
}
