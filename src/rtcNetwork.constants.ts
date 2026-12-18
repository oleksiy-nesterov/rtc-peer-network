const SIGNAL_DICTIONARY_TOKENS = [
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
].join('\n');

const SIGNAL_SDP_HEADER = [
  ' 2 IN IP4 127.0.0.1',
  's=-',
  't=0 0',
  'a=group:BUNDLE 0',
  'a=extmap-allow-mixed',
  'a=msid-semantic: WMS',
  '',
].join('\r\n');

const SIGNAL_SDP_DATA_CHANNEL = '\r\na=mid:0\r\na=sctp-port:5000\r\na=max-message-size:262144\r\n';

const SIGNAL_DICTIONARY_FRAGMENTS = [
  '\xA4from\xA4meta\xA5offer\xA6answer\xA9offerHash rport ',
  '\r\na=candidate:',
  ' typ srflx raddr ',
  ' 1 udp ',
  'v=0\r\no=-',
  '\r\na=ice-pwd:',
  ' generation 0 network-cost 999\r\na=ice-ufrag:',
  ' typ host generation 0 network-cost 999\r\na=candidate:',
  '\r\na=fingerprint:sha-256 ',
  ' typ host generation 0 network-cost 999\r\na=ice-ufrag:',
  SIGNAL_SDP_HEADER,
  '\r\na=setup:active' + SIGNAL_SDP_DATA_CHANNEL,
  '\r\na=setup:actpass' + SIGNAL_SDP_DATA_CHANNEL,
  SIGNAL_SDP_HEADER +
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\nc=IN IP4 0.0.0.0\r\na=candidate:',
].join('\0');

export const COMPRESS_SIGNAL_DICTIONARY = new TextEncoder().encode(
  SIGNAL_DICTIONARY_TOKENS + '\0' + SIGNAL_DICTIONARY_FRAGMENTS,
);

export const DEFAULT_STUN = 'stun:stun.l.google.com:19302';

export const FILE_TRANSFER_TIMEOUT = 30000; // 30 seconds

export const CANDIDATES_FALLBACK_TIMEOUT = 3000;

export const RECIPIENTS_SHARING_INTERVAL = 20000;

export const CONNECTION_TIMEOUT = 120000; // 2 minutes
