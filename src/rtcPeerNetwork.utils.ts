import { deflateSync, strToU8, inflateSync, strFromU8 } from 'fflate';
import { CANDIDATES_FALLBACK_TIMEOUT } from './rtcPeerNetwork.constants';

export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

export const fnv1aHash = (str: string): string => {
  let hash = 0x811c9dc5; // FNV-1a 32-bit offset basis
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = (hash * 0x01000193) >>> 0; // 32 bit unsigned
  }
  return hash.toString(16);
};

export const compressToBase64 = <T = never>(data: T, dictionary?: string[]): string => {
  const json = typeof data === 'string' ? data : JSON.stringify(data);
  const input = strToU8(json);

  const compressed = dictionary
    ? deflateSync(input, { level: 9, dictionary: strToU8(dictionary.join('')) })
    : deflateSync(input, { level: 9 });

  return btoa(String.fromCharCode(...compressed))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
};

export const decompressFromBase64 = <T = never>(base64: string, dictionary?: string[]): T => {
  const b64 = base64.replace(/-/g, '+').replace(/_/g, '/');
  const binaryString = atob(b64);
  const bytes = Uint8Array.from(binaryString, (c) => c.charCodeAt(0));

  const decompressed = dictionary
    ? inflateSync(bytes, { dictionary: strToU8(dictionary.join('')) })
    : inflateSync(bytes);

  const json = strFromU8(decompressed);
  return JSON.parse(json);
};

export const removeTrickle = (sdp: string) => sdp.replace(/a=ice-options:trickle\s*\n/g, '');

export const waitLocalDescription = async (peer: RTCPeerConnection): Promise<string> => {
  return new Promise((resolve) => {
    const oldHandler = peer.onicegatheringstatechange;
    peer.onicegatheringstatechange = (...args) => {
      if (oldHandler) {
        oldHandler.apply(peer, args);
      }
      if (peer.iceGatheringState === 'complete') {
        peer.onicegatheringstatechange = oldHandler;
        resolve(removeTrickle(peer.localDescription?.sdp || ''));
      }
    };

    // fallback
    setTimeout(() => {
      if (peer.iceGatheringState !== 'complete') {
        peer.onicegatheringstatechange = oldHandler;
        resolve(removeTrickle(peer.localDescription?.sdp || ''));
      }
    }, CANDIDATES_FALLBACK_TIMEOUT);
  });
};
