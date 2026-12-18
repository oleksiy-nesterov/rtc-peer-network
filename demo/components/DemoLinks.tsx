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

export const DemoLinks = ({ name }: { name: string }) => {
  const shareUrls = getShareUrls();

  if (!shareUrls.length) return null;

  return (
    <div className="space-y-2">
      <p>Open {name} on another device</p>
      <ul className="space-y-2">
        {shareUrls.map((url) => (
          <li key={url} className="flex items-center gap-3">
            <QRCodeSVG
              title={`Open ${name} on another device`}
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
  );
};
