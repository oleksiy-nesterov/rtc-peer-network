import { ImgHTMLAttributes, SyntheticEvent, useCallback, useEffect, useState } from 'react';

type BlobImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  file: File | Blob | null;
};

export const BlobImage = ({ file, onLoad, ...restProps }: BlobImageProps) => {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  const load = useCallback(
    (event: SyntheticEvent<HTMLImageElement>) => {
      onLoad?.(event);
      if (url) {
        URL.revokeObjectURL(url);
      }
    },
    [url, onLoad],
  );

  if (!url) return null;

  return <img {...restProps} src={url} onLoad={load} />;
};
