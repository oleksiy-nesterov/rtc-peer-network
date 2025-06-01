import RtcConnection from './rtcConnection';
import RtcEventListener, { RtcNetworkEventType } from './rtcEventListener';
import { RECONNECT_TIMEOUT, DEFAULT_STUN } from './rtcNetwork.constants';
import {
  isPartialRtcMessage,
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
import { handleMessage } from './rtcNetworkMessageHandler';

export class RtcNetwork extends RtcEventListener {
  readonly id: string;
  connections: RtcConnection[] = [];
  fileTransfers: Record<string, RtcFileTransfer> = {};
  private readonly iceServers?: RTCIceServer[];
  private destroyed = false;
  private reconnectTimeoutId: ReturnType<typeof setTimeout> | undefined;

  constructor(config: RtcNetworkConfig = {}) {
    super();
    this.id = config.id || generateName();
    this.iceServers = [
      { urls: DEFAULT_STUN },
      ...(config.iceServers || []).filter((v) => v.urls !== DEFAULT_STUN),
    ];
    this.reconnect();
  }

  destroy() {
    if (this.destroyed) return;

    clearTimeout(this.reconnectTimeoutId);
    this.offAll();
    Object.entries(this.fileTransfers).forEach(([key, transfer]) => {
      clearTimeout(transfer.timeoutId);
      delete this.fileTransfers[key];
    });
    this.fileTransfers = {};
    this.connections.forEach((c) => c.destroy());
    this.connections = [];
    this.destroyed = true;
    this.emit({ type: RtcNetworkEventType.DESTROY });
  }

  get isDestroyed() {
    return this.destroyed;
  }

  get isLive() {
    return this.connections.some((c) => c.isLive);
  }

  private reconnect() {
    clearTimeout(this.reconnectTimeoutId);
    this.reconnectTimeoutId = setTimeout(() => {
      this.shareRecipients(this.connections);
      this.reconnect();
    }, RECONNECT_TIMEOUT);
  }

  private shareRecipients(connection: RtcConnection | RtcConnection[]) {
    const connections = Array.isArray(connection) ? connection : [connection];
    connections
      .filter((c) => c.isLive)
      .forEach((c) => {
        const recipients = this.recipients.filter((recipientId) => {
          return recipientId !== c.recipientId && recipientId !== this.id;
        });
        if (recipients.length) {
          this.sendMessage({ meta: { recipients } }, c);
        }
      });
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

  createConnection(recipientId?: string): RtcConnection {
    const c = new RtcConnection(this.id, {
      recipientId,
      iceServers: this.iceServers,
      onEvent: (eventType, c, message) => {
        this.emit({ type: eventType, message: message as never }, c);
      },
      onDestroy: (c) => {
        this.connections = this.connections.filter((connection) => connection.id !== c.id);
      },
      onConnect: (c) => {
        if (c.recipientId) {
          this.reconnect();
          this.shareRecipients(c);
        }
      },
      onMessage: (message, c) => {
        handleMessage(message as RtcMessage, this, c);
      },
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
      this.emit({ type: RtcNetworkEventType.LOCAL_OFFER_INIT_CONNECTION }, c);
      return c;
    } catch {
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
      this.emit({ type: RtcNetworkEventType.REMOTE_OFFER_INIT_CONNECTION }, c);
      return c;
    } catch {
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

    const liveConnection = this.connections.find((c) => c.recipientId === recipientId && c.isLive);
    if (liveConnection) {
      // If there is already a live connection with this recipient, do not apply answer
      // just close a duplicate connection
      c.destroy();
      return false;
    }

    c.recipientId = recipientId;
    const answer = new RTCSessionDescription({ type: 'answer', sdp: answerSdp });
    await c.peer.setRemoteDescription(answer);
    this.emit({ type: RtcNetworkEventType.REMOTE_ANSWER_APPLIED }, c);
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
    handleMessage(message, this);
  }

  dropMessageStr(data: string) {
    const message = decompressMessage(data);
    if (!message) return;
    this.dropMessage(message);
  }

  sendMessage(message: Partial<RtcMessage> | RtcMessage['data'], connection: RtcConnection) {
    const preparedMessage = {
      to: isPartialRtcMessage(message) && message.to ? message.to : connection.recipientId,
      from: isPartialRtcMessage(message) && message.from ? message.from : this.id,
      meta: isPartialRtcMessage(message) ? message.meta : undefined,
      data: isPartialRtcMessage(message) ? message.data : message,
    };
    connection.send(preparedMessage);
    if (preparedMessage.data) {
      this.emit({ type: RtcNetworkEventType.SENT_DATA, message: preparedMessage }, connection);
    }
  }

  sendMessageToRecipients(
    message: Partial<RtcMessage> | RtcMessage['data'],
    recipientIds: string[],
  ) {
    this.connections
      .filter((c) => c.isLive)
      .forEach((c) => {
        if (!c.recipientId || !recipientIds.includes(c.recipientId)) return;
        this.sendMessage(message, c);
      });
  }

  sendFile(file: File, connection: RtcConnection) {
    if (connection.isDead) return;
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
      if (connection.isDead) return;
      const slice = file.slice(offset, offset + chunkSize);
      const chunkReader = new FileReader();
      chunkReader.onload = () => {
        if (connection.isDead || !connection.channel) return;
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
          return;
        }
        this.emit(
          {
            type: RtcNetworkEventType.SENT_DATA,
            message: { from: this.id, data: file },
          },
          connection,
        );
      };
      chunkReader.readAsArrayBuffer(slice);
    };
  }

  sendFileToRecipients(file: File, recipientIds: string[]) {
    this.connections
      .filter((c) => c.isLive)
      .forEach((c) => {
        if (!c.recipientId || !recipientIds.includes(c.recipientId)) return;
        this.sendFile(file, c);
      });
  }
}
