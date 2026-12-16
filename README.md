<p align="center">
  <img src="docs/welcome.svg" alt="RTC Peer Network" width="420" />
</p>

RtcNetwork is a TypeScript library for connecting browsers and sharing messages and files.

The project has two parts.

- [RtcNetwork](RtcNetwork.md) is the connection library in `src/`.
- The React app in `demo/` shows how the library works.

Try Demo 1 to inspect individual WebRTC connections or
Demo 2 to start a group chat and see how peers connect through a
shared participant.

## What is an RTC network?

RTC stands for _real-time communication_. WebRTC gives browsers a way to communicate in real time.
Each browser taking part is called a **peer**. Peers can open a **data channel** to exchange text,
files, or other app data. [WebRTC overview](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)

### How peers connect

The first peer makes an **offer**, and the second sends back an **answer**. These two setup messages
are called **signals**. Both demos use QR codes to exchange signals. Demo 1 also lets you copy
and paste them as text. Vite serves the demo page.
Once the connection opens, text and files travel over the WebRTC data channel.

The browsers try available network paths. On the same Wi-Fi network, a local path may work. Across
different networks, **STUN** can help the browsers find an address they can use, and **TURN** can
relay data when a direct path is blocked.
[How WebRTC finds a path](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols)

### What RtcNetwork adds

- One peer can keep several connections open and send a message or file to one peer or several.
- A connected peer can help two other peers exchange signals. For example, if A and C are both
  connected to B, B can help A and C try to open their own connection.
- RtcNetwork splits files into chunks and checks the received file before passing it to the app.

## Run the demos

Open the [live demos on GitHub Pages](https://oleksiy-nesterov.github.io/rtc-peer-network/)
or run them locally.

Use Node.js 20.19 or later in the 20 series, 22.13 or later in the 22 series, or 24 and later. Run
these commands from the project folder.

```sh
npm ci
npm run dev -- --host
```

On the computer running Vite, open the **Local** URL shown in the terminal and choose
`/demo1` or `/demo2`. For a local test, connect the other devices to the same Wi-Fi network
and open the **Network** URL shown in the terminal.

## Connect devices in Demo 1

To open Demo 1 on a second device, connect it to the same Wi-Fi network. Open **How to connect two
devices** at the bottom of Demo 1 and scan the small QR code. You can also type the address next to
that QR code, or use the **Network** URL from the terminal with `/demo1` added. This QR opens the
page. The connection QR codes appear in the steps below.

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

### Camera and connection tips

- On a phone using the plain HTTP Wi-Fi address, **Scan QR** takes a photo of the code. For a live
  preview on the computer, open the local `localhost` address or use HTTPS and allow camera access.
  [Browser camera requirements](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- Use the offer in **Use Connection Signal** and the answer in **Confirm Connection**.
- If setup stalls, start with a fresh offer and keep **Include local candidates** checked on both
  devices.

## Group chat in Demo 2

Each device runs its own `RtcNetwork`. The chat broadcasts text and images to all peers
currently connected to the sender.

### Start or join a chat

1. Open `/demo2` on both devices.
2. On device A, select **Connect → Show QR**.
3. On device B, select **Connect → Scan QR** and scan the invitation on A. B automatically
   displays **QR answer**.
4. On A, select **Scan QR Answer** and scan the code on B.

Once connected, the chat opens automatically. Type a message and select **Send**, or use
**Select Image** (the image icon on smaller screens) to send a picture.

For live scanning on a computer, use `localhost` or HTTPS and allow camera access. On a phone
using the HTTP Wi-Fi address, the system camera may open instead. Take a photo of the code
and confirm it to continue.

### Add more participants

**Any device already in the chat can invite another participant.** Select **Connect → Show QR**
in the chat header and repeat the QR exchange with the new device.

For example, if A and B are connected and B invites C, B helps A and C exchange signals
so they can establish a direct connection automatically. Once A and C are connected, close
B’s tab and send a message from A to C to see that their connection stays open.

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

### GitHub Pages

Each push to `master` builds the library, checks the demo types, runs ESLint and publishes
the demo app to GitHub Pages. To redeploy manually, choose **Actions → Build and deploy demos
→ Run workflow** on `master`. The workflow uses the GitHub Actions source in **Settings → Pages**.
