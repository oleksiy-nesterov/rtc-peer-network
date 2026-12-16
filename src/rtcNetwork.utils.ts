import { encode, decode } from 'cbor-x';
import { deflateSync, inflateSync } from 'fflate';
import { CANDIDATES_FALLBACK_TIMEOUT, COMPRESS_SIGNAL_DICTIONARY } from './rtcNetwork.constants';
import { RtcMessage, RtcSignalEncoding } from './rtcNetwork.types';

export const generateName = (() => {
  let lastTimestamp = 0;
  let counter = 0;

  // prettier-ignore
  const dict = {
    vowels: [ 'a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'ou', 'ei', 'ui'],
    consonants: [ 'b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'qu', 'r', 's', 't', 'v', 'w', 'z', 'th', 'dr', 'gl', 'kr', 'sh', 'zv', 'tr'],
    suffixes: [ 'ar', 'eth', 'ion', 'iel', 'or', 'an', 'ir', 'us', 'yn', 'el', 'is', 'orim', 'indra', 'aris', 'vala', 'eris', 'anor', 'mir', 'thel', 'undra'],
  };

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

export const updateFnv1aHash = (data: string | Uint8Array, hash = 0x811c9dc5): number => {
  for (let i = 0; i < data.length; i++) {
    hash ^= typeof data === 'string' ? data.charCodeAt(i) : data[i];
    hash = (hash * 0x01000193) >>> 0;
  }
  return hash;
};

export const fnv1aHash = (data: string | Uint8Array, is64Bit = false): string => {
  if (is64Bit) {
    let hash = 0xcbf29ce484222325n; // FNV-1a 64-bit offset basis
    const prime = 0x100000001b3n;
    for (let i = 0; i < data.length; i++) {
      hash ^= BigInt(typeof data === 'string' ? data.charCodeAt(i) : data[i]);
      hash = (hash * prime) & 0xffffffffffffffffn; // Keep within 64 bits
    }
    return hash.toString(16).padStart(16, '0');
  }

  return updateFnv1aHash(data).toString(16);
};

const compress = (data: unknown, dictionary?: Uint8Array) =>
  deflateSync(encode(data), { level: 9, dictionary });

const decompress = <T>(bytes: Uint8Array, dictionary?: Uint8Array): T =>
  decode(inflateSync(bytes, { dictionary }));

export const compressToBase64 = <T = never>(data: T, dictionary?: Uint8Array): string => {
  return btoa(String.fromCharCode(...compress(data, dictionary)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
};

export const decompressFromBase64 = <T = never>(base64: string, dictionary?: Uint8Array): T => {
  const b64 = base64.replace(/-/g, '+').replace(/_/g, '/');
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return decompress(bytes, dictionary);
};

export const compressToBase45 = <T = never>(data: T, dictionary?: Uint8Array): string => {
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
  const bytes = compress(data, dictionary);
  let encoded = '';

  for (let i = 0; i < bytes.length; i += 2) {
    const pair = i + 1 < bytes.length;
    const value = pair ? bytes[i] * 256 + bytes[i + 1] : bytes[i];
    encoded += alphabet[value % 45] + alphabet[Math.floor(value / 45) % 45];
    if (pair) encoded += alphabet[Math.floor(value / (45 * 45))];
  }

  return encoded;
};

export const decompressFromBase45 = <T = never>(base45: string, dictionary?: Uint8Array): T => {
  if (base45.length % 3 === 1) throw new Error('Invalid Base45 length');

  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
  const bytes = new Uint8Array(Math.floor((base45.length * 2) / 3));
  let offset = 0;
  for (let i = 0; i < base45.length; i += 3) {
    const pair = i + 2 < base45.length;
    const first = alphabet.indexOf(base45[i]);
    const second = alphabet.indexOf(base45[i + 1]);
    const third = pair ? alphabet.indexOf(base45[i + 2]) : 0;
    const value = first + second * 45 + third * 45 * 45;
    if (first < 0 || second < 0 || third < 0 || value > (pair ? 0xffff : 0xff)) {
      throw new Error('Invalid Base45 data');
    }

    if (pair) bytes[offset++] = value >>> 8;
    bytes[offset++] = value & 0xff;
  }

  return decompress(bytes, dictionary);
};

export const compressMessage = (
  message: Partial<RtcMessage> | null,
  encoding: RtcSignalEncoding = 'base45',
): string => {
  if (!message) return '';
  try {
    if (encoding === 'base45') {
      return compressToBase45(message, COMPRESS_SIGNAL_DICTIONARY);
    }
    return compressToBase64(message, COMPRESS_SIGNAL_DICTIONARY);
  } catch {
    return '';
  }
};

export const decompressMessage = (
  data: string,
  encoding: RtcSignalEncoding = 'base45',
): RtcMessage | null => {
  try {
    // Base45 includes spaces, so strip only clipboard line breaks and tabs here.
    const signal = data.replace(/^[\r\n\t]+|[\r\n\t]+$/g, '');
    if (encoding === 'base45') {
      return decompressFromBase45(signal, COMPRESS_SIGNAL_DICTIONARY);
    }
    return decompressFromBase64(signal.trim(), COMPRESS_SIGNAL_DICTIONARY);
  } catch {
    return null;
  }
};

export const cleanSdp = (sdp: string, includeHostCandidates = true): string => {
  return sdp
    .split('\n')
    .filter(
      (line) =>
        !line.startsWith('a=ice-options:trickle') &&
        (includeHostCandidates ||
          !line.startsWith('a=candidate') ||
          /\btyp (srflx|relay)\b/.test(line)),
    )
    .join('\n');
};

export const waitLocalDescription = async (peer: RTCPeerConnection): Promise<string> => {
  const getSdp = () => cleanSdp(peer.localDescription?.sdp || '');
  if (peer.iceGatheringState === 'complete') return getSdp();

  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timeout);
      peer.removeEventListener('icegatheringstatechange', onGatheringChange);
      resolve(getSdp());
    };
    const onGatheringChange = () => {
      if (peer.iceGatheringState === 'complete') finish();
    };
    const timeout = setTimeout(finish, CANDIDATES_FALLBACK_TIMEOUT);
    peer.addEventListener('icegatheringstatechange', onGatheringChange);
  });
};

export const cleanupConnection = (peer: RTCPeerConnection | null) => {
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

export const cleanupChannel = (channel: RTCDataChannel | null) => {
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
