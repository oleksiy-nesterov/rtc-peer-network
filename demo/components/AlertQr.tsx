import { useCallback } from 'react';
import QRCode from 'react-qr-code';
import { Alert, AlertProps } from './Alert';
import { CopyButton } from './CopyButton';

export type AlertQrProps = Omit<AlertProps, 'actionLabel' | 'onAction' | 'actionElement'> & {
  value?: string;
};

export const AlertQr = (props: AlertQrProps) => {
  const { value = '', onOpenChange, ...restProps } = props;

  const close = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  return (
    <Alert
      onOpenChange={onOpenChange}
      actionElement={<CopyButton buttonLabel="Copy" value={value} onClick={close} />}
      {...restProps}
    >
      <div className="flex flex-col items-center gap-1.5 mt-2">
        <QRCode size={256} value={value} className="mb-2" />
        <code className="w-full break-all font-mono text-sm">{value}</code>
      </div>
    </Alert>
  );
};
