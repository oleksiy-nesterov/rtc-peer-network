import { QRCodeSVG } from 'qrcode.react';

const getShareUrls = () => {
  const { hostname, origin, pathname } = window.location;
  const isLoopback =
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.startsWith('127.') ||
    hostname === '[::1]' ||
    hostname === '0.0.0.0';
  const origins = isLoopback
    ? Array.from(
        document.querySelectorAll<HTMLMetaElement>('meta[name="demo-network-url"]'),
        (tag) => tag.content,
      )
    : [origin];

  return origins.map((url) => new URL(pathname, url).href);
};

export const DemoInstructions = () => {
  const shareUrls = getShareUrls();

  return (
    <details className="rounded-lg border text-sm leading-relaxed text-muted-foreground">
      <summary className="cursor-pointer rounded-lg px-4 py-3 font-semibold">
        How to connect two devices
      </summary>
      <div className="space-y-3 px-4 pb-4">
        {shareUrls.length > 0 ? (
          <div>
            <p>Scan the QR code or open this address on the other device:</p>
            <ul className="mt-2 space-y-2">
              {shareUrls.map((url) => (
                <li key={url} className="flex items-center gap-3">
                  <QRCodeSVG
                    title="Open Demo 1 on another device"
                    size={96}
                    marginSize={4}
                    value={url}
                    className="shrink-0 rounded-sm"
                  />
                  <a href={url} className="min-w-0 break-all underline underline-offset-2">
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p>
            To open this demo from another device on Wi-Fi, start Vite with{' '}
            <code>npm run dev -- --host</code>.
          </p>
        )}
        <ol className="list-decimal space-y-1.5 ps-5">
          <li>Open Demo 1 on both devices. For a local test, use the same Wi-Fi network.</li>
          <li>
            On the first device, choose <strong>Create Connection → New Connection</strong> to show
            the QR code.
          </li>
          <li>
            On the second device, choose <strong>Create Connection → Use Connection Signal</strong>.
            Tap <strong>Scan QR</strong>, point your camera at the code, then press{' '}
            <strong>Apply</strong>.
          </li>
          <li>On the second device, tap the QR button on the connection card to show the reply.</li>
          <li>
            On the first device, choose <strong>Confirm Connection</strong>, scan or paste the
            reply, and press <strong>Apply</strong>.
          </li>
          <li>
            When both cards show <strong>connected</strong>, send a message each way. Use the image
            button to test sending an image.
          </li>
        </ol>
      </div>
    </details>
  );
};
