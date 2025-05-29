export const convertImageToWebP = async (file: File, quality: number = 0.8): Promise<File> => {
  if (!file.type.startsWith('image/')) {
    throw new Error('Provided file is not an image');
  }

  if (file.type === 'image/webp') {
    return file;
  }

  let img: HTMLImageElement | ImageBitmap;

  if (file.type.includes('svg')) {
    img = await new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const imgEl = new Image();
      imgEl.decoding = 'async';
      imgEl.onload = () => {
        URL.revokeObjectURL(url);
        resolve(imgEl);
      };
      imgEl.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Error loading SVG image'));
      };
      imgEl.src = url;
    });
  } else {
    img = await createImageBitmap(file);
  }

  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.drawImage(img, 0, 0);

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('WebP conversion failed'))),
      'image/webp',
      quality,
    );
  });

  return new File([blob], file.name.replace(/\.[^.]+$/, '.webp'), {
    type: 'image/webp',
    lastModified: Date.now(),
  });
};
