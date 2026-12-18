import RtcConnection from './rtcConnection';
import RtcEventListener, { RtcNetworkEventType } from './rtcEventListener';
import { RECIPIENTS_SHARING_INTERVAL, DEFAULT_STUN } from './rtcNetwork.constants';
import {
  isPartialRtcMessage,
  RtcAnswerMessage,
  RtcFileTransfer,
  RtcMessage,
  RtcNetworkConfig,
  RtcOfferMessage,
  RtcSendResult,
  RtcSignalEncoding,
} from './rtcNetwork.types';
import {
  compressMessage,
  decompressMessage,
  generateName,
  cleanSdp,
  updateFnv1aHash,
  waitLocalDescription,
} from './rtcNetwork.utils';
import { handleMessage } from './rtcNetworkMessageHandler';

export class RtcNetwork extends RtcEventListener {
  readonly id: string;
  connections: RtcConnection[] = [];
  fileTransfers: Record<string, RtcFileTransfer> = {};
  private fileTransferSequence = 0;
  private readonly applyingAnswers = new WeakSet<RtcConnection>();
  private readonly recipientSharingDisabled: boolean;
  private readonly iceServers?: RTCIceServer[];
  private destroyed = false;
  private recipientsSharingTimeoutId: ReturnType<typeof setTimeout> | undefined;

  constructor(config: RtcNetworkConfig = {}) {
    super();
    this.recipientSharingDisabled = config.disableRecipientSharing ?? false;
    this.id = config.id || generateName();
    this.iceServers = [
      { urls: DEFAULT_STUN },
      ...(config.iceServers || []).filter((v) => v.urls !== DEFAULT_STUN),
    ];
    this.scheduleRecipientsSharing();
  }

  destroy() {
    if (this.destroyed) return;

    clearTimeout(this.recipientsSharingTimeoutId);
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

  private scheduleRecipientsSharing() {
    if (this.recipientSharingDisabled) return;

    clearTimeout(this.recipientsSharingTimeoutId);
    this.recipientsSharingTimeoutId = setTimeout(() => {
      this.shareRecipients(this.connections);
      this.scheduleRecipientsSharing();
    }, RECIPIENTS_SHARING_INTERVAL);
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
        if (!this.recipientSharingDisabled && c.recipientId) {
          this.scheduleRecipientsSharing();
          this.shareRecipients(c);
        }
      },
      onMessage: (message, c) => {
        handleMessage(message as RtcMessage, this, c);
      },
      onInvalidMessage: (c, error) => {
        this.emit(
          {
            type: RtcNetworkEventType.RECEIVE_FAILED,
            failure: { reason: 'invalid-message', ...(error === undefined ? {} : { error }) },
          },
          c,
        );
      },
    });
    this.connections.push(c);
    return c;
  }

  async createConnectionWithLocalOffer(recipientId?: string): Promise<RtcConnection | null> {
    let c: RtcConnection | undefined;
    try {
      // Start the channel before attaching a known recipient to an outgoing offer.
      c = this.createConnection();
      c.recipientId = recipientId;
      const offer = await c.peer.createOffer();
      await c.peer.setLocalDescription(offer);
      c.localSignalSdp = await waitLocalDescription(c.peer);
      if (c.isDestroyed) return null;
      this.emit({ type: RtcNetworkEventType.LOCAL_OFFER_INIT_CONNECTION }, c);
      return c;
    } catch {
      c?.destroy();
      return null;
    }
  }

  async createConnectionByRemoteOffer(
    recipientId: string,
    offerSdp: string,
  ): Promise<RtcConnection | null> {
    let c: RtcConnection | undefined;
    try {
      c = this.createConnection(recipientId);
      const offer = new RTCSessionDescription({ type: 'offer', sdp: offerSdp });
      await c.peer.setRemoteDescription(offer);
      const answer = await c.peer.createAnswer();
      await c.peer.setLocalDescription(answer);
      c.localSignalSdp = await waitLocalDescription(c.peer);
      if (c.isDestroyed) return null;
      this.emit({ type: RtcNetworkEventType.REMOTE_OFFER_INIT_CONNECTION }, c);
      return c;
    } catch {
      c?.destroy();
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
    if (!c || c.peer.signalingState !== 'have-local-offer' || this.applyingAnswers.has(c)) {
      return false;
    }

    const liveConnection = this.connections.find(
      (other) => other !== c && other.recipientId === recipientId && other.isLive,
    );
    if (liveConnection) {
      // If there is already a live connection with this recipient, do not apply answer
      // just close a duplicate connection
      c.destroy();
      return false;
    }

    const previousRecipientId = c.recipientId;
    this.applyingAnswers.add(c);
    try {
      c.recipientId = recipientId;
      const answer = new RTCSessionDescription({ type: 'answer', sdp: answerSdp });
      await c.peer.setRemoteDescription(answer);
    } catch {
      c.recipientId = previousRecipientId;
      return false;
    } finally {
      this.applyingAnswers.delete(c);
    }
    if (c.isDestroyed) return false;
    this.emit({ type: RtcNetworkEventType.REMOTE_ANSWER_APPLIED }, c);
    return true;
  }

  getSignalMessage(
    c: RtcConnection,
    includeHostCandidates = true,
  ): Omit<RtcOfferMessage | RtcAnswerMessage, 'to'> | null {
    const sdp = c.localSignalSdp ?? c.peer.localDescription?.sdp;
    if (!sdp) return null;

    const message = {
      from: this.id,
      meta: {} as Record<string, string>,
    };

    if (c.hasLocalDescriptionOffer) {
      message.meta.offer = cleanSdp(sdp, includeHostCandidates);
      return message as RtcOfferMessage;
    } else if (c.hasLocalDescriptionAnswer) {
      message.meta.answer = cleanSdp(sdp, includeHostCandidates);
      message.meta.offerHash = c.remoteDescriptionHash;
      return message as RtcAnswerMessage;
    }

    return null;
  }

  getSignalMessageStr(
    c: RtcConnection,
    includeHostCandidates = true,
    encoding: RtcSignalEncoding = 'base45',
  ): string {
    return compressMessage(this.getSignalMessage(c, includeHostCandidates), encoding);
  }

  dropMessage(message: RtcMessage) {
    handleMessage(message, this);
  }

  dropMessageStr(data: string, encoding: RtcSignalEncoding = 'base45') {
    const message = decompressMessage(data, encoding);
    if (!message) return;
    this.dropMessage(message);
  }

  sendMessage(
    message: Partial<RtcMessage> | RtcMessage['data'],
    connection: RtcConnection,
  ): RtcSendResult {
    const preparedMessage = {
      to: isPartialRtcMessage(message) && message.to ? message.to : connection.recipientId,
      from: isPartialRtcMessage(message) && message.from ? message.from : this.id,
      meta: isPartialRtcMessage(message) ? message.meta : undefined,
      data: isPartialRtcMessage(message) ? message.data : message,
    };
    const result = connection.send(preparedMessage);
    if (result.ok && preparedMessage.data !== undefined) {
      this.emit({ type: RtcNetworkEventType.SENT_DATA, message: preparedMessage }, connection);
    }
    return result;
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

  async sendFile(file: File, connection: RtcConnection): Promise<RtcSendResult> {
    if (!connection.hasOpenChannel) {
      return { ok: false, reason: 'channel-not-open' };
    }
    if (!connection.recipientId) {
      return { ok: false, reason: 'recipient-not-set' };
    }

    const fileTransferId = String(++this.fileTransferSequence);
    let offset = 0;
    const hashChunkSize = 256 * 1024;
    const chunkSize = 16 * 1024; // 16KB

    try {
      // Read slices to limit memory use and let the browser work between hash updates.
      let checksum = updateFnv1aHash('');
      for (let start = 0; start < file.size; start += hashChunkSize) {
        const bytes = await file.slice(start, start + hashChunkSize).arrayBuffer();
        checksum = updateFnv1aHash(new Uint8Array(bytes), checksum);
      }
      const fileHash = checksum.toString(16);

      do {
        const fileChunk = await file.slice(offset, offset + chunkSize).arrayBuffer();
        const result = this.sendMessage(
          {
            meta: {
              fileTransferId,
              fileHash,
              fileName: file.name,
              fileSize: file.size,
              fileType: file.type,
              fileChunk,
              fileChunkOffset: offset,
            },
          },
          connection,
        );
        if (!result.ok) return result;
        offset += chunkSize;
      } while (offset < file.size);
    } catch (error) {
      return { ok: false, reason: 'read-failed', error };
    }

    this.emit(
      {
        type: RtcNetworkEventType.SENT_DATA,
        message: { from: this.id, data: file },
      },
      connection,
    );
    return { ok: true };
  }

  sendFileToRecipients(file: File, recipientIds: string[]) {
    this.connections
      .filter((c) => c.isLive)
      .forEach((c) => {
        if (!c.recipientId || !recipientIds.includes(c.recipientId)) return;
        void this.sendFile(file, c);
      });
  }
}
