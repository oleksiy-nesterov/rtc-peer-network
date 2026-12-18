<p align="center">
  <img src="docs/welcome.svg" alt="RTC Peer Network" width="420" />
</p>

RtcNetwork is a TypeScript library for connecting browsers and sharing messages and files.

The project has two parts.

- [RtcNetwork](RtcNetwork.md) is the connection library in `src/`.
- The React app in `demo/` shows how the library works.

| Demo              | What you can try                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------ |
| Demo 1 (`/demo1`) | Inspect individual WebRTC connections and exchange messages and images.                                |
| Demo 2 (`/demo2`) | Start a group chat and see how participants establish direct connections through a shared participant. |
| Demo 3 (`/demo3`) | Move a colored dot on a shared area and watch one browser update every connected client.               |

## What is an RTC network?

RTC stands for _real-time communication_. WebRTC gives browsers a way to communicate in real time.
Each WebRTC connection can carry a **data channel** for exchanging text,
files, or other app data. [WebRTC overview](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)

### How connections work

The first browser makes an **offer**, and the second sends back an **answer**. These two setup messages
are called **signals**. All three demos use QR codes to exchange signals. Demo 1 also lets you copy
and paste them as text. Vite serves the demo page.
Once the connection opens, text and files travel over the WebRTC data channel.

The browsers try available network paths. On the same Wi-Fi network, a local path may work. Across
different networks, **STUN** can help the browsers find an address they can use, and **TURN** can
relay data when a direct path is blocked.
[How WebRTC finds a path](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols)

### What RtcNetwork adds

- One browser can keep several connections open and send messages or files to multiple recipients.
- If A and C both have a connection to B, they can exchange signals through B and try to open
  a direct connection to each other.
- RtcNetwork splits files into chunks and checks the received file before passing it to the app.

## Run the demos

Open the [live demos on GitHub Pages](https://oleksiy-nesterov.github.io/rtc-peer-network/)
or run them locally.

Use Node.js 20.19 or later in the 20 series, 22.13 or later in the 22 series, or 24 and later. Run
these commands from the project folder.

```sh
npm ci
npm run dev
```

The dev server listens on all network interfaces so other devices can open the demos.
Use it on a trusted network. To restrict access to this computer, run `npm run dev -- --host localhost`.

On the computer running Vite, open the **Local** URL shown in the terminal and choose a demo.
Connect the other devices to the same Wi-Fi network. Open **How to connect devices** in the
demo and scan the small QR code with the other device’s camera app, or enter the address
beside it. This opens the same demo. The steps below explain how to connect the devices.

For live scanning on a computer, use `localhost` or HTTPS and allow camera access. On a phone
using the HTTP Wi-Fi address, the system camera may open instead. Take a photo of the code
and confirm it to continue.
[Browser camera requirements](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

## Connect devices in Demo 1

1. On the first device, select **Create Connection → New Connection**. This shows the offer QR
   code. Leave **Include local candidates** checked for a test on the same Wi-Fi network.
2. On the second device, select **Create Connection → Use Connection Signal**. Select **Scan QR**
   and scan the offer. You can also copy the offer text on the first device and paste it here.
   Select **Apply**.
3. On the second device, select the QR button on the new connection card. This shows the answer.
4. On the first device, select **Confirm Connection**. Scan the answer or paste its text, then
   select **Apply**.
5. Wait for both cards to show **connected**. Send a text message in each direction. To test a
   file transfer, use **Select Image** on a connection card and check that the image appears on
   the other device.

You can also test with two tabs on one computer. Use **Copy** and paste the offer and answer between
the tabs.

### Connection tips

- Use the offer in **Use Connection Signal** and the answer in **Confirm Connection**.
- If setup stalls, start with a fresh offer and keep **Include local candidates** checked on both
  devices.

## Group chat in Demo 2

Each device runs its own `RtcNetwork`. The chat broadcasts text and images over all of
the sender’s live connections.

### Start or join a chat

1. Open `/demo2` on both devices.
2. On device A, select **Connect → Show QR**.
3. On device B, select **Connect → Connect with QR** and scan the invitation on A. B automatically
   displays **QR answer**.
4. On A, select **Scan QR Answer** and scan the code on B.

Once connected, the chat opens automatically. Type a message and select **Send**, or use
**Select Image** (the image icon on smaller screens) to send a picture.

### Add more participants

**Any device already in the chat can invite another participant.** Select **Connect → Show QR**
in the chat header and repeat the QR exchange with the new device.

For example, if A and B are connected and B invites C, B helps A and C exchange signals
so they can establish a direct connection automatically. Once A and C are connected, close
B’s tab and send a message from A to C to see that their connection stays open.

## Shared area in Demo 3

One browser acts as the **Server** and keeps track of the dots. Each **Client** connects
directly to that browser and controls one dot. Keep the server tab open throughout the session.

1. Open `/demo3` on both devices. On the first device, select **Server** to show the invitation.
2. On the second device, select **Client** and scan the server’s QR code.
3. On the server, select **Scan QR Answer** and scan the client’s reply.
4. On the client, find the color next to your ID in the header. Tap or click anywhere in the
   shared area to move the matching dot. Watch it move on both screens.

To add another device, select **Add Client** on the server and repeat steps 2 and 3 with
the new client. Move a dot on each client in turn. Every screen shows both dots, even though
the clients have no direct connection to each other.

## Build and check

```sh
npm run build
npm run build:demo
npm run typecheck:src
npm run typecheck:demo
npm run lint
```

`npm run build` builds the library into `dist/`. `npm run build:demo` builds the app into
`demo/dist/`.
