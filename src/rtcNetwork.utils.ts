import { encode, decode } from 'cbor-x';
import { deflateSync, inflateSync } from 'fflate';
import { CANDIDATES_FALLBACK_TIMEOUT, COMPRESS_SIGNAL_DICTIONARY_v1 } from './rtcNetwork.constants';
import { RtcMessage } from './rtcNetwork.types';

export const generateName = (() => {
  let lastTimestamp = 0;
  let counter = 0;

  // prettier-ignore
  const dict = {
    vowels: [ 'a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'ou', 'ei', 'ui'],
    consonants: [ 'b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'qu', 'r', 's', 't', 'v', 'w', 'z', 'th', 'dr', 'gl', 'kr', 'sh', 'zv', 'tr'],
    suffixes: [ 'ar', 'eth', 'ion', 'iel', 'or', 'an', 'ir', 'us', 'yn', 'el', 'is', 'orim', 'indra', 'aris', 'vala', 'eris', 'anor', 'mir', 'thel', 'undra'],
  }

  const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
  const getRandom = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  return (): string => {
    const now = Date.now();

    if (now === lastTimestamp) {
      counter++;
    } else {
      lastTimestamp = now;
      counter = 0;
    }

    let name =
      capitalize(getRandom(dict.consonants)) +
      getRandom(dict.vowels) +
      getRandom(dict.consonants) +
      getRandom(dict.vowels);

    const suffixIndex = (now + counter) % dict.suffixes.length;
    name += dict.suffixes[suffixIndex];

    // If several calls in one millisecond - add 1 more warehouse
    if (counter > 0) {
      name += getRandom(dict.consonants) + getRandom(dict.vowels);
    }

    return name;
  };
})();

export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

export const fnv1aHash = (data: string | Uint8Array, is64Bit = false): string => {
  let hash;
  if (is64Bit) {
    hash = 0xcbf29ce484222325n; // FNV-1a 64-bit offset basis
    const prime = 0x100000001b3n;
    for (let i = 0; i < data.length; i++) {
      hash ^= BigInt(typeof data === 'string' ? data.charCodeAt(i) : data[i]);
      hash = (hash * prime) & 0xffffffffffffffffn; // Keep within 64 bits
    }
    return hash.toString(16).padStart(16, '0');
  }

  hash = 0x811c9dc5; // FNV-1a 32-bit offset basis
  for (let i = 0; i < data.length; i++) {
    hash ^= typeof data === 'string' ? data.charCodeAt(i) : data[i];
    hash = (hash * 0x01000193) >>> 0; // 32-bit unsigned
  }
  return hash.toString(16);
};

export const compressToBase64 = <T = never>(data: T, dictionary?: Uint8Array): string => {
  const input = encode(data);
  const compressed = dictionary
    ? deflateSync(input, { level: 9, dictionary })
    : deflateSync(input, { level: 9 });

  return btoa(String.fromCharCode(...compressed))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
};

export const decompressFromBase64 = <T = never>(base64: string, dictionary?: Uint8Array): T => {
  const b64 = base64.replace(/-/g, '+').replace(/_/g, '/');
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

  const decompressed = dictionary ? inflateSync(bytes, { dictionary }) : inflateSync(bytes);
  return decode(decompressed);
};

export const compressMessage = (message: Partial<RtcMessage> | null): string => {
  if (!message) return '';
  try {
    return compressToBase64(message, COMPRESS_SIGNAL_DICTIONARY_v1);
  } catch {
    return '';
  }
};

export const decompressMessage = (data: string): RtcMessage | null => {
  try {
    return decompressFromBase64(data.trim(), COMPRESS_SIGNAL_DICTIONARY_v1);
  } catch {
    return null;
  }
};

export const cleanSdp = (sdp: string): string => {
  return sdp
    .split('\n')
    .filter(
      (line) =>
        (!line.startsWith('a=candidate') || line.includes('srflx') || line.includes('relay')) && // remove all candidates except srflx and relay
        !line.startsWith('a=ice-options:trickle'), // remove trickle candidates
    )
    .join('\n');
};

export const waitLocalDescription = async (peer: RTCPeerConnection): Promise<string> => {
  return new Promise((resolve) => {
    const oldHandler = peer.onicegatheringstatechange;
    peer.onicegatheringstatechange = (...args) => {
      if (oldHandler) {
        oldHandler.apply(peer, args);
      }
      if (peer.iceGatheringState === 'complete') {
        peer.onicegatheringstatechange = oldHandler;
        resolve(cleanSdp(peer.localDescription?.sdp || ''));
      }
    };

    // fallback
    setTimeout(() => {
      if (peer.iceGatheringState !== 'complete') {
        peer.onicegatheringstatechange = oldHandler;
        resolve(cleanSdp(peer.localDescription?.sdp || ''));
      }
    }, CANDIDATES_FALLBACK_TIMEOUT);
  });
};

export const cleanupPeerConnection = (peer: RTCPeerConnection | null) => {
  if (!peer) return;

  try {
    if (peer.connectionState !== 'closed') {
      peer.close();
    }

    peer.ondatachannel = null;
    peer.ontrack = null;
    peer.onconnectionstatechange = null;
    peer.oniceconnectionstatechange = null;
    peer.onicegatheringstatechange = null;
    peer.onsignalingstatechange = null;
    peer.onnegotiationneeded = null;
    peer.onicecandidate = null;

    if ('getTransceivers' in peer) {
      peer.getTransceivers().forEach((transceiver) => {
        try {
          transceiver.stop?.();
        } catch {}
      });
    }

    peer.getSenders?.().forEach((sender) => {
      try {
        sender.track?.stop();
      } catch {}
    });
  } catch (err) {
    console.warn('Failed to cleanup peer connection:', err);
  }
};

export const cleanupDataChannel = (channel: RTCDataChannel | null) => {
  if (!channel) return;

  try {
    if (channel.readyState !== 'closed') {
      channel.close();
    }

    channel.onopen = null;
    channel.onclose = null;
    channel.onerror = null;
    channel.onmessage = null;
  } catch (err) {
    console.warn('Failed to cleanup data channel:', err);
  }
};
