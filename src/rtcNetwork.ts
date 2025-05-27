import RtcConnection from './rtcConnection';
import RtcEventListener, { RtcNetworkEventType } from './rtcEventListener';
import {
  isAnswerRtcMessage,
  isOfferRtcMessage,
  isPartialRtcMessage,
  isRecipientsRtcMessage,
  RtcAnswerMessage,
  RtcMessage,
  RtcNetworkConfig,
  RtcOfferMessage,
} from './rtcNetwork.types';
import {
  compressMessage,
  decompressMessage,
  generateName,
  removeTrickle,
  waitLocalDescription,
} from './rtcNetwork.utils';

export class RtcNetwork extends RtcEventListener {
  id: string;
  channelId: string;
  connections: RtcConnection[] = [];
  private readonly iceServers?: RTCIceServer[];

  constructor(config: RtcNetworkConfig = {}) {
    super();
    this.id = config.id || generateName();
    this.channelId = config.channelId || 'dataChannel';
    this.iceServers = config.iceServers;
  }

  get isLive() {
    return this.connections.some((c) => c.isLive);
  }

  private onMessage(message: RtcMessage, connection?: RtcConnection) {
    let connections: RtcConnection[];
    if (connection) {
      connections = [connection];
    } else {
      connections = this.connections.filter((connection) => connection.recipientId === message.to);
    }
    connections.forEach((c) => {
      this.emit(c, {
        type: RtcNetworkEventType.CONNECTION_MESSAGE,
        message: message,
      });
    });

    if (message.to && message.to !== this.id) {
      // forward message to recipient
      this.sendMessageToRecipients(message, [message.to]);
      return;
    }
    if (isOfferRtcMessage(message)) {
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
    if (isAnswerRtcMessage(message)) {
      this.applyRemoteAnswer(message.from, message.data.offerHash, message.data.answer);
      return;
    }
    if (isRecipientsRtcMessage(message)) {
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
        type: RtcNetworkEventType.CONNECTION_MESSAGE_WITH_PAYLOAD,
        message: message,
      });
    });
  }

  private setupChannel(c: RtcConnection) {
    if (!c.channel) {
      c.channel = c.peer.createDataChannel(this.channelId);
    }
    c.channel.onmessage = (event) => {
      const message = decompressMessage(event.data);
      if (message) {
        this.onMessage(message, c);
      }
    };
    c.channel.onopen = () => {
      this.emit(c, {
        type: RtcNetworkEventType.CHANNEL_OPENED,
      });
    };
    c.channel.onclose = () => {
      this.emit(c, {
        type: RtcNetworkEventType.CHANNEL_CLOSED,
      });
    };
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

  getConnectionByRecipientId(id: string): RtcConnection | null {
    const c = this.connections.find((c) => c.recipientId && c.recipientId === id);
    if (!c) {
      return null;
    }
    return c;
  }

  closeConnection(c: RtcConnection) {
    this.emit(c, {
      type: RtcNetworkEventType.CONNECTION_CLOSED,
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

  createConnection(recipientId?: string): RtcConnection {
    const c = new RtcConnection(this.id, recipientId, this.iceServers);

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
        type: RtcNetworkEventType.CONNECTION_CHANGED,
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
            type: RtcNetworkEventType.CONNECTION_CHANGED,
          });
        };

    this.emit(c, {
      type: RtcNetworkEventType.CONNECTION_CREATED,
    });

    this.connections.push(c);
    return c;
  }

  async createConnectionWithLocalOffer(recipientId?: string): Promise<RtcConnection | null> {
    try {
      const c = this.createConnection(recipientId);
      const offer = await c.peer.createOffer();
      await c.peer.setLocalDescription(offer);
      await waitLocalDescription(c.peer);

      this.emit(c, {
        type: RtcNetworkEventType.CONNECTION_CREATED_WITH_LOCAL_OFFER,
      });

      return c;
    } catch (_error) {
      return null;
    }
  }

  async createConnectionByRemoteOffer(
    recipientId: string,
    offerSdp: string,
  ): Promise<RtcConnection | null> {
    try {
      const c = this.createConnection(recipientId);
      const offer = new RTCSessionDescription({ type: 'offer', sdp: offerSdp });
      await c.peer.setRemoteDescription(offer);
      const answer = await c.peer.createAnswer();
      await c.peer.setLocalDescription(answer);
      await waitLocalDescription(c.peer);

      this.emit(c, {
        type: RtcNetworkEventType.CONNECTION_CREATED_BY_REMOTE_OFFER,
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
      type: RtcNetworkEventType.CONNECTION_APPLIED_REMOTE_ANSWER,
    });

    return true;
  }

  getSignalMessage(c: RtcConnection): Omit<RtcOfferMessage | RtcAnswerMessage, 'to'> | null {
    if (!c.peer.localDescription?.sdp) return null;

    const message = {
      from: this.id,
      data: {} as Record<string, string>,
    };

    if (c.hasLocalDescriptionOffer) {
      message.data.offer = removeTrickle(c.peer.localDescription.sdp);
      return message as RtcOfferMessage;
    } else if (c.hasLocalDescriptionAnswer) {
      message.data.answer = removeTrickle(c.peer.localDescription.sdp);
      message.data.offerHash = c.remoteDescriptionHash;
      return message as RtcAnswerMessage;
    }

    return null;
  }

  getSignalMessageStr(c: RtcConnection, compress = false): string {
    return compressMessage(this.getSignalMessage(c), compress);
  }

  dropMessage(message: RtcMessage) {
    this.onMessage(message);
  }

  dropMessageStr(data: string, compress = false) {
    const message = decompressMessage(data, compress);
    if (!message) return;
    this.dropMessage(message);
  }

  sendMessage(message: Partial<RtcMessage> | RtcMessage['payload'], connection: RtcConnection) {
    connection.send({
      to: isPartialRtcMessage(message) && message.to ? message.to : connection.recipientId,
      from: isPartialRtcMessage(message) && message.from ? message.from : this.id,
      data: isPartialRtcMessage(message) ? message.data : undefined,
      payload: isPartialRtcMessage(message) ? message.payload : message,
    });
  }

  sendMessageToRecipients(
    message: Partial<RtcMessage> | RtcMessage['payload'],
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
