import { decode } from 'cbor-x';
import RtcConnection from './rtcConnection';
import RtcEventListener, { RtcNetworkEventType } from './rtcEventListener';
import { DEFAULT_STUN, FILE_TRANSFER_TIMEOUT } from './rtcNetwork.constants';
import {
  isAnswerRtcMessage,
  isFileRtcMessage,
  isOfferRtcMessage,
  isPartialRtcMessage,
  isRecipientsRtcMessage,
  RtcAnswerMessage,
  RtcFileTransfer,
  RtcMessage,
  RtcNetworkConfig,
  RtcOfferMessage,
} from './rtcNetwork.types';
import {
  compressMessage,
  decompressMessage,
  fnv1aHash,
  generateName,
  cleanSdp,
  waitLocalDescription,
} from './rtcNetwork.utils';

export class RtcNetwork extends RtcEventListener {
  id: string;
  channelId: string;
  connections: RtcConnection[] = [];
  fileTransfers: Record<string, RtcFileTransfer> = {};
  private readonly iceServers?: RTCIceServer[];

  constructor(config: RtcNetworkConfig = {}) {
    super();
    this.id = config.id || generateName();
    this.channelId = config.channelId || 'dataChannel';
    this.iceServers = [
      { urls: DEFAULT_STUN },
      ...(config.iceServers || []).filter((v) => v.urls !== DEFAULT_STUN),
    ];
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
      this.createConnectionByRemoteOffer(message.from, message.meta.offer).then((newConnection) => {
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
      this.applyRemoteAnswer(message.from, message.meta.offerHash, message.meta.answer);
      return;
    }
    if (isRecipientsRtcMessage(message)) {
      message.meta.recipients.forEach((recipientId) => {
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
    if (isFileRtcMessage(message)) {
      const { fileChunkOffset, fileChunk, fileHash, fileName, fileSize, fileType } = message.meta;
      const key = `${message.from}-${fileHash}-${fileName}-${connections.map((c) => c.id).join('-')}`;

      if (fileChunkOffset === 0 && !this.fileTransfers[key]) {
        this.fileTransfers[key] = {
          size: 0,
          buffers: [],
          timeoutId: setTimeout(() => {
            delete this.fileTransfers[key];
            // emit timeout event ...
          }, FILE_TRANSFER_TIMEOUT),
        };
      }

      const transfer = this.fileTransfers[key];

      if (!transfer) {
        return;
      }

      transfer.buffers.push(fileChunk);
      transfer.size += fileChunk.byteLength;

      if (transfer.size >= fileSize) {
        const fileMessage = {
          from: message.from,
          to: message.to,
          data: new File([new Blob(transfer.buffers)], fileName, {
            type: fileType,
            lastModified: Date.now(),
          }),
        };
        clearTimeout(transfer.timeoutId);
        delete this.fileTransfers[key];
        connections.forEach((c) => {
          this.emit(c, {
            type: RtcNetworkEventType.CONNECTION_MESSAGE_WITH_DATA,
            message: fileMessage,
          });
        });
      }
      return;
    }
    // custom message
    connections.forEach((c) => {
      this.emit(c, {
        type: RtcNetworkEventType.CONNECTION_MESSAGE_WITH_DATA,
        message: message,
      });
    });
  }

  private setupChannel(c: RtcConnection) {
    if (!c.channel) {
      c.channel = c.peer.createDataChannel(this.channelId);
    }
    c.channel.binaryType = 'arraybuffer';
    c.channel.onmessage = (event) => {
      const message = decode(new Uint8Array(event.data));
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
    return c || null;
  }

  getConnectionByRecipientId(id: string): RtcConnection | null {
    const c = this.connections.find((c) => c.recipientId && c.recipientId === id);
    return c || null;
  }

  closeConnection(c: RtcConnection) {
    this.emit(c, {
      type: RtcNetworkEventType.CONNECTION_CLOSED,
    });
    c.destroy();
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
              meta: { recipients },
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
      meta: {} as Record<string, string>,
    };

    if (c.hasLocalDescriptionOffer) {
      message.meta.offer = cleanSdp(c.peer.localDescription.sdp);
      return message as RtcOfferMessage;
    } else if (c.hasLocalDescriptionAnswer) {
      message.meta.answer = cleanSdp(c.peer.localDescription.sdp);
      message.meta.offerHash = c.remoteDescriptionHash;
      return message as RtcAnswerMessage;
    }

    return null;
  }

  getSignalMessageStr(c: RtcConnection): string {
    return compressMessage(this.getSignalMessage(c));
  }

  dropMessage(message: RtcMessage) {
    this.onMessage(message);
  }

  dropMessageStr(data: string) {
    const message = decompressMessage(data);
    if (!message) return;
    this.dropMessage(message);
  }

  sendMessage(message: Partial<RtcMessage> | RtcMessage['data'], connection: RtcConnection) {
    connection.send({
      to: isPartialRtcMessage(message) && message.to ? message.to : connection.recipientId,
      from: isPartialRtcMessage(message) && message.from ? message.from : this.id,
      meta: isPartialRtcMessage(message) ? message.meta : undefined,
      data: isPartialRtcMessage(message) ? message.data : message,
    });
  }

  sendMessageToRecipients(
    message: Partial<RtcMessage> | RtcMessage['data'],
    recipientIds: string[],
  ) {
    this.connections.forEach((c) => {
      if (!c.recipientId || !recipientIds.includes(c.recipientId)) {
        return;
      }
      this.sendMessage(message, c);
    });
  }

  sendFile(file: File, connection: RtcConnection) {
    let offset = 0;
    const chunkSize = 16 * 1024; // 16KB
    const reader = new FileReader();
    let fileHash = '';

    reader.onload = (e) => {
      fileHash = fnv1aHash(new Uint8Array(e.target?.result as ArrayBuffer));
      sendChunk();
    };

    reader.readAsArrayBuffer(file);

    const sendChunk = () => {
      if (connection.isDead) {
        return;
      }
      const slice = file.slice(offset, offset + chunkSize);
      const chunkReader = new FileReader();
      chunkReader.onload = () => {
        if (connection.isDead || !connection.channel) {
          return;
        }
        this.sendMessage(
          {
            meta: {
              fileHash,
              fileName: file.name,
              fileSize: file.size,
              fileType: file.type,
              fileChunk: chunkReader.result as ArrayBuffer,
              fileChunkOffset: offset,
            },
          },
          connection,
        );
        offset += chunkSize;
        if (offset < file.size) {
          sendChunk();
        }
      };
      chunkReader.readAsArrayBuffer(slice);
    };
  }

  sendFileToRecipients(file: File, recipientIds: string[]) {
    this.connections.forEach((c) => {
      if (!c.recipientId || !recipientIds.includes(c.recipientId)) {
        return;
      }
      this.sendFile(file, c);
    });
  }
}
