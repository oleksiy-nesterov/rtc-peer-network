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

const CANDIDATES_FALLBACK_TIMEOUT = 3000;

export const waitLocalDescription = async (peer: RTCPeerConnection): Promise<string> => {
  return new Promise((resolve) => {
    const oldHandler = peer.onicegatheringstatechange;
    peer.onicegatheringstatechange = (...args) => {
      if (oldHandler) {
        oldHandler.apply(peer, args);
      }
      if (peer.iceGatheringState === 'complete') {
        resolve(peer.localDescription?.sdp || '');
        peer.onicegatheringstatechange = oldHandler;
      }
    };

    // fallback
    setTimeout(() => {
      if (peer.iceGatheringState !== 'complete') {
        resolve(peer.localDescription?.sdp || '');
        peer.onicegatheringstatechange = oldHandler;
      }
    }, CANDIDATES_FALLBACK_TIMEOUT);
  });
};
