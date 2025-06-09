import { decode, encode } from 'cbor-x';
import { RtcConnectionEventType } from './rtcEventListener';
import { CONNECTION_TIMEOUT } from './rtcNetwork.constants';
import { RtcMessage } from './rtcNetwork.types';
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
};

class RtcConnection {
  id: string;
  recipientId?: string;
  peer: RTCPeerConnection;
  channel?: RTCDataChannel;
  createdAt: Date;
  updatedAt: Date;

  private destroyed = false;
  private connectionTimeoutId: ReturnType<typeof setTimeout> | undefined;
  private readonly onEvent?: RtcConnectionCreateOptions['onEvent'];
  private readonly onDestroy?: RtcConnectionCreateOptions['onDestroy'];
  private readonly onConnect?: RtcConnectionCreateOptions['onConnect'];
  private readonly onMessage?: RtcConnectionCreateOptions['onMessage'];

  constructor(
    networkId: string,
    {
      recipientId,
      iceServers,
      onEvent,
      onDestroy,
      onConnect,
      onMessage,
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

    this.peer = new RTCPeerConnection({ iceServers });

    if (recipientId) {
      // white the channel
      this.peer.ondatachannel = ({ channel }) => {
        this.channel = channel;
        this.setupChannel();
      };
    } else {
      // initialize the channel
      this.channel = this.peer.createDataChannel('data');
      this.setupChannel();
    }

    this.peer.onconnectionstatechange = () => {
      if (this.isDestroyed) return;
      if (this.isDead) {
        this.destroy();
        return;
      }
      if (this.peer.connectionState === 'connected') {
        this.onConnect?.(this);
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
      if (this.isDestroyed) return;
      if (['new', 'connecting'].includes(this.peer.connectionState)) {
        this.destroy();
      }
    }, CONNECTION_TIMEOUT);
  }

  private setupChannel() {
    if (this.isDestroyed || !this.channel) return;

    this.channel.binaryType = 'arraybuffer';
    this.channel.onmessage = (event) => {
      try {
        const message = decode(new Uint8Array(event.data));
        if (message) {
          this.onMessage?.(message, this);
        }
      } catch {}
    };
    this.channel.onopen = () => {
      this.onEvent?.(
        [
          RtcConnectionEventType.CONNECTION_CHANNEL_OPENED,
          RtcConnectionEventType.CONNECTION_CHANGED,
        ],
        this,
      );
    };
    this.channel.onclose = () => {
      this.onEvent?.(
        [
          RtcConnectionEventType.CONNECTION_CHANNEL_CLOSED,
          RtcConnectionEventType.CONNECTION_CHANGED,
        ],
        this,
      );
    };
  }

  send(message: Partial<RtcMessage>) {
    if (this.isDestroyed || this.isDead || this.channel?.readyState !== 'open' || !this.recipientId)
      return;
    this.channel.send(encode(message));
    this.onEvent?.(RtcConnectionEventType.CONNECTION_MESSAGE_SENT, this, message);
  }

  destroy() {
    if (this.isDestroyed) return;

    clearTimeout(this.connectionTimeoutId);

    if (this.channel) {
      if (this.channel.readyState !== 'closed') {
        this.channel.close();
      }
      cleanupChannel(this.channel);
      this.channel = undefined;
    }

    if (this.peer.connectionState !== 'closed') {
      this.peer.close();
    }
    cleanupConnection(this.peer);

    this.destroyed = true;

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

  get localDescriptionHash() {
    return !this.isDestroyed && this.peer.localDescription?.sdp
      ? fnv1aHash(cleanSdp(this.peer.localDescription.sdp))
      : '';
  }

  get remoteDescriptionHash() {
    return !this.isDestroyed && this.peer.remoteDescription?.sdp
      ? fnv1aHash(cleanSdp(this.peer.remoteDescription.sdp))
      : '';
  }

  get isDead() {
    return (
      this.isDestroyed || ['disconnected', 'failed', 'closed'].includes(this.peer.connectionState)
    );
  }

  get isLive() {
    return (
      !this.isDestroyed &&
      this.peer.connectionState === 'connected' &&
      this.channel?.readyState === 'open'
    );
  }
}

export default RtcConnection;
