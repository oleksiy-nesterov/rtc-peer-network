import { ChangeEvent, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import type { ReaderOptions } from 'zxing-wasm/reader';
import qrReaderUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';
import { Button } from '@/shadcn/ui/button';

const qrReaderOverrides = { locateFile: () => qrReaderUrl };
const qrReaderOptions: ReaderOptions = {
  formats: ['QRCode'],
  maxNumberOfSymbols: 1,
  textMode: 'Plain',
};

async function loadQrReader() {
  const { prepareZXingModule, readBarcodes } = await import('zxing-wasm/reader');
  prepareZXingModule({ overrides: qrReaderOverrides });
  return readBarcodes;
}

function getQrPixels(
  context: CanvasRenderingContext2D,
  source: CanvasImageSource,
  width: number,
  height: number,
  limit = 1600,
) {
  const scale = Math.min(1, limit / Math.max(width, height));
  const canvasWidth = Math.max(1, Math.round(width * scale));
  const canvasHeight = Math.max(1, Math.round(height * scale));
  if (context.canvas.width !== canvasWidth) context.canvas.width = canvasWidth;
  if (context.canvas.height !== canvasHeight) context.canvas.height = canvasHeight;
  context.drawImage(source, 0, 0, canvasWidth, canvasHeight);
  return context.getImageData(0, 0, canvasWidth, canvasHeight);
}

async function readQrImage(file: File, abort: AbortSignal): Promise<string | undefined> {
  const readBarcodes = await loadQrReader();
  if (abort.aborted) return;

  const [result] = await readBarcodes(file, qrReaderOptions);
  if (result?.isValid) return result.text;
  if (!result?.error || abort.aborted) return;

  // The browser may support photo formats the decoder cannot open directly.
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (abort.aborted) return;
    const context = document.createElement('canvas').getContext('2d');
    if (!context) throw new Error('Canvas is unavailable');
    const pixels = getQrPixels(context, image, image.naturalWidth, image.naturalHeight, 2304);
    const [decoded] = await readBarcodes(pixels, qrReaderOptions);
    if (decoded?.isValid) return decoded.text;
  } finally {
    URL.revokeObjectURL(url);
  }
}

type QrPickerProps = {
  onRead: (text: string) => string | void;
  cameraOnly?: boolean;
};

export const QrPicker = ({ onRead, cameraOnly = false }: QrPickerProps) => {
  const cameraInput = useRef<HTMLInputElement>(null);
  const cameraVideo = useRef<HTMLVideoElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [reading, setReading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [status, setStatus] = useState('');
  const hasLiveCamera = !!navigator.mediaDevices?.getUserMedia;
  const usePhotoCapture =
    !hasLiveCamera && (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);

  useEffect(() => () => pending.current?.abort(), []);

  const stopCamera = () => {
    pending.current?.abort();
    pending.current = null;
    setScanning(false);
    setStatus('');
  };

  const scanQr = async () => {
    if (usePhotoCapture) {
      cameraInput.current?.click();
      return;
    }

    if (!hasLiveCamera) {
      setStatus('Open this demo on localhost or over HTTPS to use the camera.');
      return;
    }

    const video = cameraVideo.current;
    if (!video) return;

    const request = new AbortController();
    pending.current = request;
    setScanning(true);
    setStatus('Opening camera…');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
      });
      const releaseCamera = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (video.srcObject === stream) video.srcObject = null;
      };
      if (request.signal.aborted) {
        releaseCamera();
        return;
      }
      request.signal.addEventListener('abort', releaseCamera, { once: true });

      video.srcObject = stream;
      await video.play();
      const readBarcodes = await loadQrReader();
      const context = document
        .createElement('canvas')
        .getContext('2d', { willReadFrequently: true });
      if (!context) throw new Error('Canvas is unavailable');
      if (request.signal.aborted) return;
      setStatus('Point the camera at the QR code.');

      while (!request.signal.aborted && stream.active) {
        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
          const pixels = getQrPixels(context, video, video.videoWidth, video.videoHeight);
          const [result] = await readBarcodes(pixels, qrReaderOptions);
          if (request.signal.aborted) return;
          if (result?.isValid) {
            setStatus(onRead(result.text) ?? 'QR code read.');
            return;
          }
        }
        await new Promise((resolve) => setTimeout(resolve, 125));
      }
      if (!request.signal.aborted) setStatus('Camera disconnected. Try scanning again.');
    } catch (error) {
      if (!request.signal.aborted) {
        setStatus(
          error instanceof DOMException && error.name === 'NotAllowedError'
            ? 'Allow camera access in your browser and try again.'
            : 'Could not open the camera. Check that it is available and try again.',
        );
      }
    } finally {
      if (!request.signal.aborted) {
        request.abort();
        pending.current = null;
        setScanning(false);
      }
    }
  };

  const startCamera = useEffectEvent(scanQr);
  // Launch native capture during the user interaction that mounted the scanner.
  useLayoutEffect(() => {
    if (cameraOnly) void startCamera();
  }, [cameraOnly]);

  const readImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    pending.current?.abort();
    const request = new AbortController();
    pending.current = request;
    setReading(true);
    setStatus('Reading QR code…');

    try {
      const text = await readQrImage(file, request.signal);
      if (request.signal.aborted) return;
      if (!text) {
        setStatus('Could not read the QR code. Try scanning again.');
      } else {
        setStatus(onRead(text) ?? 'QR code read.');
      }
    } catch {
      if (!request.signal.aborted) setStatus('Could not read the image. Try another one.');
    } finally {
      if (!request.signal.aborted) {
        pending.current = null;
        setReading(false);
      }
    }
  };

  const captureInput = usePhotoCapture && (
    <input
      ref={cameraInput}
      hidden
      type="file"
      accept="image/*"
      capture="environment"
      onChange={readImage}
    />
  );

  if (cameraOnly) {
    return (
      <div className="space-y-3">
        {captureInput}
        <video
          ref={cameraVideo}
          autoPlay
          muted
          playsInline
          hidden={!scanning}
          className="max-h-[70dvh] w-full rounded-lg"
        />
        <p role="status" className="text-sm">
          {status}
        </p>
        {!scanning && (hasLiveCamera || usePhotoCapture) && (
          <Button className="min-h-11 w-full" onClick={scanQr} disabled={reading}>
            {usePhotoCapture ? 'Open camera' : 'Retry scan'}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        className="min-h-11 w-full"
        onClick={scanning ? stopCamera : scanQr}
        disabled={reading}
      >
        {scanning ? 'Stop scan' : 'Scan QR'}
      </Button>
      {hasLiveCamera && (
        <div hidden={!scanning}>
          <video ref={cameraVideo} autoPlay muted playsInline className="max-h-48 w-full rounded" />
        </div>
      )}
      {captureInput}
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {status}
      </p>
    </div>
  );
};
