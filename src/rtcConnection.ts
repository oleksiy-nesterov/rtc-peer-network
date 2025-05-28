import { encode } from 'cbor-x';
import { RtcMessage } from './rtcNetwork.types';
import {
  cleanupDataChannel,
  cleanupPeerConnection,
  fnv1aHash,
  generateId,
  cleanSdp,
} from './rtcNetwork.utils';

class RtcConnection {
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

  send(message: Partial<RtcMessage>) {
    if (this.channel?.readyState !== 'open' || !this.recipientId) {
      return;
    }
    this.channel.send(encode(message));
  }

  destroy() {
    if (this.channel) {
      if (this.channel.readyState !== 'closed') {
        this.channel.close();
      }
      cleanupDataChannel(this.channel);
      this.channel = undefined;
    }

    if (this.peer.connectionState !== 'closed') {
      this.peer.close();
    }
    cleanupPeerConnection(this.peer);
  }

  get hasLocalDescriptionOffer() {
    return this.peer.localDescription?.type === 'offer' && this.peer.localDescription?.sdp;
  }

  get hasLocalDescriptionAnswer() {
    return this.peer.localDescription?.type === 'answer' && this.peer.remoteDescription?.sdp;
  }

  get localDescriptionHash() {
    return this.peer.localDescription?.sdp
      ? fnv1aHash(cleanSdp(this.peer.localDescription.sdp))
      : '';
  }

  get remoteDescriptionHash() {
    return this.peer.remoteDescription?.sdp
      ? fnv1aHash(cleanSdp(this.peer.remoteDescription.sdp))
      : '';
  }

  get isDead() {
    return ['disconnected', 'failed', 'closed'].includes(this.peer.connectionState);
  }

  get isLive() {
    return this.peer.connectionState === 'connected' && this.channel?.readyState === 'open';
  }
}

export default RtcConnection;
