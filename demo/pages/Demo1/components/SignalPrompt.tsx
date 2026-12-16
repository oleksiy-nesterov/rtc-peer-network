import { decompressMessage } from '@rtc/rtcNetwork.utils';
import { QrPicker } from '../../../components/QrPicker';
import { Prompt } from '../../../providers/PopUpsProvider/popups/Prompt';
import { Textarea } from '@/shadcn/ui/textarea';

type SignalKind = 'offer' | 'answer';

const isExpectedSignal = (signal: string, kind: SignalKind): boolean => {
  const message = decompressMessage(signal);
  const meta = message?.meta;
  if (!message?.from || typeof message.from !== 'string' || !meta || typeof meta !== 'object') {
    return false;
  }

  return kind === 'offer'
    ? 'offer' in meta && typeof meta.offer === 'string' && !!meta.offer
    : 'answer' in meta &&
        typeof meta.answer === 'string' &&
        !!meta.answer &&
        'offerHash' in meta &&
        typeof meta.offerHash === 'string' &&
        !!meta.offerHash;
};

type SignalPromptProps = {
  kind: SignalKind;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (signal?: string) => void;
};

export const SignalPrompt = ({ kind, isOpen, onOpenChange, onApply }: SignalPromptProps) => (
  <Prompt
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    title={kind === 'offer' ? 'Use connection signal' : 'Confirm connection'}
    description={
      kind === 'offer'
        ? 'Scan the QR code or paste the signal from the first device.'
        : 'Scan the reply QR code or paste the reply from the other device.'
    }
    onApply={onApply}
    render={(value, setValue) => (
      <div className="space-y-3">
        {isOpen && (
          <QrPicker
            onRead={(signal) => {
              if (!isExpectedSignal(signal, kind)) {
                return kind === 'offer'
                  ? 'Scan the QR for a new connection.'
                  : 'Scan the QR for the reply.';
              }

              setValue(signal);
              return 'Signal ready. Press Apply to continue.';
            }}
          />
        )}
        <Textarea
          aria-label="Connection signal"
          placeholder="Paste the signal here"
          value={value ?? ''}
          onChange={(event) => setValue(event.target.value)}
          className="field-sizing-fixed w-full resize-y break-all"
          rows={6}
        />
      </div>
    )}
  />
);
