export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

const CANDIDATES_FALLBACK_TIMEOUT = 3000;

export const waitLocalDescription = async (connection: RTCPeerConnection): Promise<string> => {
  return new Promise((resolve) => {
    connection.onicegatheringstatechange = () => {
      if (connection.iceGatheringState === 'complete') {
        resolve(connection.localDescription?.sdp || '');
      }
    };

    // fallback
    setTimeout(() => {
      if (connection.iceGatheringState !== 'complete') {
        resolve(connection.localDescription?.sdp || '');
      }
    }, CANDIDATES_FALLBACK_TIMEOUT);
  });
};
