# RtcNetwork

`RtcNetwork` manages WebRTC connections in a browser. Each instance has its own ID and a list of
connections. An app can send data over one connection or several.

The library is part of this repository. In a browser app built from this repository, import
`RtcNetwork` from [src/rtcNetwork.ts](src/rtcNetwork.ts). The demos use the `@rtc/` alias for
these imports. See [README.md](README.md) to run the demos.

## Set up a connection

A signal is the setup data that two browsers exchange before their channel opens. Your app chooses how
to share it. Demo 1 uses QR codes and copy and paste.

1. On the first browser, call `await network.createConnectionWithLocalOffer()`. It returns a
   connection, or `null` if setup fails.
2. Call `network.getSignalMessageStr(connection)` to turn the offer into text. Send that text to
   the other browser.
3. Before passing the offer to `network.dropMessageStr(offer)` on the second browser, subscribe to
   `RtcNetworkEventType.REMOTE_OFFER_INIT_CONNECTION`. When the event arrives, use
   `event.detail.connectionId` to look up the connection. Call `getSignalMessageStr` on that
   connection to get the answer.
4. Send the answer back to the first browser and call `network.dropMessageStr(answer)` there.
5. Wait for `RtcConnectionEventType.CONNECTION_CHANNEL_OPENED` before sending data. Subscribe
   before you apply the answer, or check `connection.hasOpenChannel` if setup is already in progress.

`dropMessageStr` starts processing the signal and returns immediately. Listen for events to track
progress. In an app, give the user a way to cancel or retry if the expected event does not arrive.

### Options

| Option                                                             | What it does                                                                                                                                                        |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `new RtcNetwork({ id, iceServers })`                               | Sets the local network ID and adds ICE servers. Both options are optional. The library creates an ID when one is omitted.                                           |
| `new RtcNetwork({ disableRecipientSharing: true })`                | Disables sending recipient lists on connection and at regular intervals. The flag defaults to `false`. Incoming lists and signals are still processed.              |
| `getSignalMessageStr(connection, includeHostCandidates, encoding)` | Returns the offer or answer as text. It returns an empty string if no signal is ready.                                                                              |
| `includeHostCandidates`                                            | Defaults to `true`. Keep it enabled to include local network paths. Using `false` can make the QR smaller by leaving out local paths.                               |
| `encoding`                                                         | Defaults to `'base45'`, which fits well in a QR code. You can also use `'base64'`, which produces URL-safe Base64 text. Pass the same encoding to `dropMessageStr`. |

Keep the Base45 text as returned. Spaces can be part of the signal. For structured messages, use
`getSignalMessage(connection)` and `dropMessage(message)`.

The library adds a default STUN server. STUN helps browsers find an address that the other browser can
reach. If a direct path is unavailable, you can add a TURN server as a relay using `iceServers`.

### Recipient sharing

By default, `RtcNetwork` sends a new connection the IDs of other known recipients and
repeats the exchange over live connections every 20 seconds. In Demo 2, this lets A and C
discover each other through B and try to open a direct connection.

Demo 3 sets the following option on both the server and the clients.

```ts
const network = new RtcNetwork({ disableRecipientSharing: true });
```

This disables the initial and periodic announcements. The instance still processes incoming
recipient lists and signals, and the app can still use `network.recipients` to send updates.
The app assigns the server and client roles and pairs each client with the server.

## Send and receive

Use `sendMessage(text, connection)` for a text message. Use
`await sendFile(file, connection)` for a browser `File`. Both calls give the same kind of result.

- `{ ok: true }` means the local data channel accepted the message or all file chunks for sending.
  Delivery to the other browser is a separate step.
- `{ ok: false, reason }` means sending failed. The reason is `channel-not-open`,
  `recipient-not-set`, `send-failed`, or `read-failed`. Some failures include an `error` field.

The receiver gets a file after all chunks arrive and the checksum matches. The checksum detects
transfer errors.

```ts
import { RtcNetworkEventType } from './src/rtcEventListener';
import { RtcNetwork } from './src/rtcNetwork';

const network = new RtcNetwork();

network.on(RtcNetworkEventType.RECEIVED_DATA, ({ detail }) => {
  const data = detail.message?.data;
  if (data instanceof File) {
    console.log('File received', data.name, data.size);
  } else if (typeof data === 'string') {
    console.log('Message received', data);
  }
});

network.on(RtcNetworkEventType.RECEIVE_FAILED, ({ detail }) => {
  console.warn('Receive failed', detail.failure?.reason);
});

export async function sendToRecipient(recipientId: string, text: string, file?: File) {
  const connection = network.getConnectionByRecipientId(recipientId);
  if (!connection?.hasOpenChannel) return;

  const result = file
    ? await network.sendFile(file, connection)
    : network.sendMessage(text, connection);
  if (!result.ok) console.warn('Send failed', result.reason);
}
```

The example assumes the app has opened a connection to the recipient before calling `sendToRecipient`.

### Events

The event enums are in [src/rtcEventListener.ts](src/rtcEventListener.ts). Read the event data from
`event.detail`.

| Event                          | When it happens                                                                         |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| `LOCAL_OFFER_INIT_CONNECTION`  | A local offer is ready.                                                                 |
| `REMOTE_OFFER_INIT_CONNECTION` | A local answer to a remote offer is ready.                                              |
| `REMOTE_ANSWER_APPLIED`        | The browser accepted the answer and is setting up the channel.                          |
| `CONNECTION_CHANNEL_OPENED`    | The data channel is open. This event is in `RtcConnectionEventType`.                    |
| `SENT_DATA`                    | The local data channel accepted the data for sending.                                   |
| `RECEIVED_DATA`                | A message or a complete file arrived. Read it from `detail.message?.data`.              |
| `RECEIVE_FAILED`               | A message was invalid or a file transfer failed. Read the reason from `detail.failure`. |

### Send to several recipients

Use `sendMessageToRecipients(text, recipientIds)` or
`sendFileToRecipients(file, recipientIds)`. These methods send to matching live connections.
Use the single-connection methods when you need a result for each recipient.

## Look up and close connections

- `network.id` is the local network ID. `network.connections` lists its connection objects.
- `network.recipients` lists known recipient IDs for connections that are still active or opening.
- `getConnectionById(id)` looks up a local connection. `getConnectionByRecipientId(id)` looks up a
  connection by the recipient’s ID. Both return `null` when no connection matches.
- `connection.destroy()` closes one connection. `network.destroy()` closes all of the network’s
  connections and clears its timers and listeners.
- Use `network.off(eventType, handler)` to remove one listener while keeping the network running.

## Use it in React

[src/rtcNetworkProvider.tsx](src/rtcNetworkProvider.tsx) provides a React context. Wrap your app in
`RtcNetworkProvider` and use `useRtcNetwork()` in a child to get `{ network }`.
`useRtcNetworkMessageHistory(connectionId)` keeps recent send and receive events for that
connection in memory. Demo 1 uses this hook to show the chat.
