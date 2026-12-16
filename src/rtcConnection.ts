import { decode, encode } from 'cbor-x';
import { RtcConnectionEventType } from './rtcEventListener';
import { CONNECTION_TIMEOUT } from './rtcNetwork.constants';
import { RtcMessage, RtcSendResult } from './rtcNetwork.types';
import {
  cleanupChannel,
  cleanupConnection,
  fnv1aHash,
  generateId,
  cleanSdp,
} from './rtcNetwork.utils';

type RtcConnectionCreateOptions = {
  recipientId?: string;
  iceServers?: RTCIceServer[];
  onEvent?: (
    eventType: RtcConnectionEventType | RtcConnectionEventType[],
    connection: RtcConnection,
    message?: Partial<RtcMessage>,
  ) => void;
  onDestroy?: (connection: RtcConnection) => void;
  onConnect?: (connection: RtcConnection) => void;
  onMessage?: (message: unknown, connection: RtcConnection) => void;
  onInvalidMessage?: (connection: RtcConnection, error?: unknown) => void;
};

class RtcConnection {
  id: string;
  recipientId?: string;
  peer: RTCPeerConnection;
  localSignalSdp?: string;
  channel?: RTCDataChannel;
  createdAt: Date;
  updatedAt: Date;

  private destroyed = false;
  private connected = false;
  private connectionTimeoutId: ReturnType<typeof setTimeout> | undefined;
  private readonly onEvent?: RtcConnectionCreateOptions['onEvent'];
  private readonly onDestroy?: RtcConnectionCreateOptions['onDestroy'];
  private readonly onConnect?: RtcConnectionCreateOptions['onConnect'];
  private readonly onMessage?: RtcConnectionCreateOptions['onMessage'];
  private readonly onInvalidMessage?: RtcConnectionCreateOptions['onInvalidMessage'];

  constructor(
    networkId: string,
    {
      recipientId,
      iceServers,
      onEvent,
      onDestroy,
      onConnect,
      onMessage,
      onInvalidMessage,
    }: RtcConnectionCreateOptions,
  ) {
    const date = new Date();
    this.recipientId = recipientId;
    this.id = `${networkId}-${generateId()}`;
    this.createdAt = date;
    this.updatedAt = date;
    this.onEvent = onEvent;
    this.onDestroy = onDestroy;
    this.onConnect = onConnect;
    this.onMessage = onMessage;
    this.onInvalidMessage = onInvalidMessage;

    this.peer = new RTCPeerConnection({ iceServers });

    if (!recipientId) {
      // Create the outgoing data channel.
      this.channel = this.peer.createDataChannel('data');
      this.setupChannel();
    } else {
      // Wait for the remote peer to open the data channel.
      this.peer.ondatachannel = ({ channel }) => {
        this.channel = channel;
        this.setupChannel();
      };
    }

    this.peer.onconnectionstatechange = () => {
      if (this.isDestroyed) return;
      if (this.isDead) {
        this.destroy();
        return;
      }
      if (this.peer.connectionState === 'connected') {
        this.notifyConnected();
        this.onEvent?.(RtcConnectionEventType.CONNECTION_OPENED, this);
      }
      this.onEvent?.(RtcConnectionEventType.CONNECTION_CHANGED, this);
    };

    this.peer.oniceconnectionstatechange =
      this.peer.onicegatheringstatechange =
      this.peer.onsignalingstatechange =
        () => {
          if (this.isDestroyed) return;
          this.onEvent?.(RtcConnectionEventType.CONNECTION_CHANGED, this);
          if (this.isDead) this.destroy();
        };

    this.connectionTimeoutId = setTimeout(() => {
      if (!this.isLive) this.destroy();
    }, CONNECTION_TIMEOUT);
  }

  private notifyConnected() {
    if (this.connected || !this.isLive) return;
    this.connected = true;
    clearTimeout(this.connectionTimeoutId);
    this.onConnect?.(this);
  }

  private setupChannel() {
    if (this.isDestroyed || !this.channel) return;

    this.channel.binaryType = 'arraybuffer';
    this.channel.onmessage = (event) => {
      try {
        const message = decode(new Uint8Array(event.data));
        if (
          message &&
          typeof message.from === 'string' &&
          (message.to === undefined || typeof message.to === 'string') &&
          (message.meta === undefined || (message.meta && typeof message.meta === 'object'))
        ) {
          this.onMessage?.(message, this);
          return;
        }
      } catch (error) {
        this.onInvalidMessage?.(this, error);
        return;
      }
      this.onInvalidMessage?.(this);
    };
    this.channel.onopen = () => {
      this.notifyConnected();
      this.onEvent?.(
        [
          RtcConnectionEventType.CONNECTION_CHANNEL_OPENED,
          RtcConnectionEventType.CONNECTION_CHANGED,
        ],
        this,
      );
    };
    this.channel.onclose = () => {
      if (this.isDestroyed) return;
      this.onEvent?.(
        [
          RtcConnectionEventType.CONNECTION_CHANNEL_CLOSED,
          RtcConnectionEventType.CONNECTION_CHANGED,
        ],
        this,
      );
      this.destroy();
    };
  }

  private get openChannel(): RTCDataChannel | undefined {
    const channel = this.channel;
    return !this.isDead && channel?.readyState === 'open' ? channel : undefined;
  }

  get hasOpenChannel() {
    return this.openChannel !== undefined;
  }

  send(message: Partial<RtcMessage>): RtcSendResult {
    const channel = this.openChannel;
    if (!channel) {
      return { ok: false, reason: 'channel-not-open' };
    }
    if (!this.recipientId) {
      return { ok: false, reason: 'recipient-not-set' };
    }
    try {
      channel.send(encode(message));
    } catch (error) {
      return { ok: false, reason: 'send-failed', error };
    }

    this.onEvent?.(RtcConnectionEventType.CONNECTION_MESSAGE_SENT, this, message);
    return { ok: true };
  }

  destroy() {
    if (this.isDestroyed) return;

    this.destroyed = true;
    clearTimeout(this.connectionTimeoutId);

    cleanupChannel(this.channel ?? null);
    this.channel = undefined;
    cleanupConnection(this.peer);

    this.onDestroy?.(this);
    this.onEvent?.(RtcConnectionEventType.CONNECTION_DESTROYED, this);
  }

  get isDestroyed() {
    return this.destroyed;
  }

  get hasLocalDescriptionOffer() {
    return (
      !this.isDestroyed &&
      this.peer.localDescription?.type === 'offer' &&
      this.peer.localDescription?.sdp
    );
  }

  get hasLocalDescriptionAnswer() {
    return (
      !this.isDestroyed &&
      this.peer.localDescription?.type === 'answer' &&
      this.peer.remoteDescription?.sdp
    );
  }

  // Use the compact SDP for offer matching in both signal modes.
  get localDescriptionHash() {
    const sdp = this.localSignalSdp ?? this.peer.localDescription?.sdp;
    return !this.isDestroyed && sdp ? fnv1aHash(cleanSdp(sdp, false)) : '';
  }

  get remoteDescriptionHash() {
    return !this.isDestroyed && this.peer.remoteDescription?.sdp
      ? fnv1aHash(cleanSdp(this.peer.remoteDescription.sdp, false))
      : '';
  }

  get isDead() {
    return (
      this.isDestroyed || ['disconnected', 'failed', 'closed'].includes(this.peer.connectionState)
    );
  }

  get isLive() {
    return this.peer.connectionState === 'connected' && this.hasOpenChannel;
  }
}

export default RtcConnection;
