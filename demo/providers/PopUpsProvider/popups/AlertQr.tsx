import { QRCodeSVG } from 'qrcode.react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { copyText } from '../../../utils/clipboard';
import { Alert, AlertProps } from './Alert';
import { Textarea } from '@/shadcn/ui/textarea';

export type AlertQrProps = AlertProps & {
  value?: string;
  showCopy?: boolean;
};

export const AlertQr = (props: AlertQrProps) => {
  const { value = '', showCopy = true, buttons = [], onOpenChange, children, ...restProps } = props;
  const signalRef = useRef<HTMLTextAreaElement>(null);
  const [copyFailed, setCopyFailed] = useState(false);

  const changeOpen = (open: boolean) => {
    if (!open) setCopyFailed(false);
    onOpenChange(open);
  };

  const copy = async () => {
    if (!(await copyText(value, signalRef.current))) {
      setCopyFailed(true);
      return;
    }
    toast.success('Signal copied');
    changeOpen(false);
  };

  return (
    <Alert
      onOpenChange={changeOpen}
      buttons={showCopy && value ? [...buttons, { label: 'Copy', onClick: copy }] : buttons}
      {...restProps}
    >
      <div className="flex flex-col items-center gap-1.5 mt-2">
        {children}
        <QRCodeSVG
          size={320}
          value={value}
          level="L"
          boostLevel={false}
          marginSize={4}
          className="mb-2 h-auto max-w-full"
        />
        {showCopy && (
          <Textarea
            ref={signalRef}
            aria-label="Connection signal"
            value={value}
            readOnly
            className="h-20 min-h-0 w-full resize-none break-all font-mono field-sizing-fixed"
          />
        )}
        {showCopy && copyFailed && (
          <p role="status" className="w-full text-sm text-muted-foreground">
            Automatic copy is unavailable. Use your browser’s Copy command on the selected text.
          </p>
        )}
      </div>
    </Alert>
  );
};
