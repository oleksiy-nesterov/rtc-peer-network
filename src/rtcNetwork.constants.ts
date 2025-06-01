export const COMPRESS_SIGNAL_DICTIONARY_v1 = new TextEncoder().encode(
  [
    'v=0',
    'o=-',
    's=-',
    't=0 0',
    'UDP',
    'DTLS',
    'SCTP',
    'WVb5',
    'TLS',
    'RTP',
    'SAVPF',
    'WMS',
    'udp',
    'typ',
    'host',
    'generation',
    'network-cost',
    'trickle',
    'actpass',
    'active',
    'sha-256',
    'webrtc-datachannel',
    'c=IN IP4',
    'm=video',
    'm=audio',
    'm=application',
    'a=group:',
    'a=candidate:',
    'a=ice-ufrag:',
    'a=ice-pwd:',
    'a=ice-options:',
    'a=fingerprint:',
    'a=setup:',
    'a=mid:',
    'a=sctp-port:',
    'a=max-message-size:',
    'a=extmap-allow-mixed',
    'a=group:BUNDLE',
    'a=msid-semantic:',
    'a=sendrecv',
    'a=recvonly',
    'a=rtcp:',
    'a=rtpmap:',
    'a=setup:actpass',
    'a=fmtp:',
    'from',
    'to',
    'data',
    'offer',
    'answer',
    'offerHash',
  ].join('\n'),
);

export const DEFAULT_STUN = 'stun:stun.l.google.com:19302';

export const FILE_TRANSFER_TIMEOUT = 30000; // 30 seconds

export const CANDIDATES_FALLBACK_TIMEOUT = 3000;

export const RECONNECT_TIMEOUT = 20000;

export const CONNECTION_TIMEOUT = 60000; // 60 seconds
