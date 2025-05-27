import { deflateSync, strToU8, inflateSync, strFromU8 } from 'fflate';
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

export const compressMessage = (message: Partial<RtcMessage> | null, compress = false): string => {
  if (!message) return '';
  try {
    const str = JSON.stringify(message);
    return compress ? compressToBase64(str, COMPRESS_SIGNAL_DICTIONARY_v1) : str;
  } catch (_error) {
    return '';
  }
};

export const decompressMessage = (data: string, compress = false): RtcMessage | null => {
  try {
    return compress
      ? decompressFromBase64(data.trim(), COMPRESS_SIGNAL_DICTIONARY_v1)
      : JSON.parse(data);
  } catch (_error) {
    return null;
  }
};

export const removeTrickle = (sdp: string) => sdp.replace(/a=ice-options:trickle\s*\r?\n/g, '');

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
