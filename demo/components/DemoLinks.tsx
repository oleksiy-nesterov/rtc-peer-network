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

export const DemoLinks = ({ name, qrOnly = false }: { name: string; qrOnly?: boolean }) => {
  const shareUrls = getShareUrls();

  return (
    <>
      {shareUrls.length > 0 ? (
        <div className="space-y-2">
          {!qrOnly && <p>Open {name} on another device</p>}
          <ul className="space-y-2">
            {shareUrls.map((url) => (
              <li key={url} className={qrOnly ? 'flex justify-center' : 'flex items-center gap-3'}>
                <QRCodeSVG
                  title={`Open ${name} on another device`}
                  size={qrOnly ? 152 : 96}
                  marginSize={4}
                  value={url}
                  className="shrink-0 rounded-sm"
                />
                {!qrOnly && (
                  <a href={url} className="min-w-0 break-all underline underline-offset-2">
                    {url}
                  </a>
                )}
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
    </>
  );
};
