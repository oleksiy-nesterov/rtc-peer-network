import { QRCodeSVG } from 'qrcode.react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Alert, AlertProps } from './Alert';
import { CopyButton } from '../../../components/CopyButton';
import { Textarea } from '@/shadcn/ui/textarea';

export type AlertQrProps = Omit<AlertProps, 'actionLabel' | 'onAction' | 'actionElement'> & {
  value?: string;
};

export const AlertQr = (props: AlertQrProps) => {
  const { value = '', onOpenChange, children, ...restProps } = props;
  const signalRef = useRef<HTMLTextAreaElement>(null);
  const [copyFailed, setCopyFailed] = useState(false);

  const changeOpen = (open: boolean) => {
    if (!open) setCopyFailed(false);
    onOpenChange(open);
  };

  return (
    <Alert
      onOpenChange={changeOpen}
      actionElement={
        <CopyButton
          buttonLabel="Copy"
          className="min-h-11 sm:min-h-9"
          value={value}
          copyTargetRef={signalRef}
          onClick={() => {
            toast.success('Signal copied');
            changeOpen(false);
          }}
          onCopyError={() => setCopyFailed(true)}
        />
      }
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
        <Textarea
          ref={signalRef}
          aria-label="Connection signal"
          value={value}
          readOnly
          className="h-20 min-h-0 w-full resize-none break-all font-mono field-sizing-fixed"
        />
        {copyFailed && (
          <p role="status" className="w-full text-sm text-muted-foreground">
            Automatic copy is unavailable. Use your browser’s Copy command on the selected text.
          </p>
        )}
      </div>
    </Alert>
  );
};
