import { Card } from '@radix-ui/themes';
import { Details } from './Details';

type ConnectionProps = {
  id: string;
  recipientId?: string;
  connectionState?: string;
  signalingState?: string;
};

export const Connection = (props: ConnectionProps) => {
  const { id, recipientId, connectionState, signalingState } = props;

  return (
    <Card size="2" variant="classic">
      <Details
        items={[
          { label: 'Id', value: id },
          { label: 'Recipient Id', value: recipientId || '-' },
          { label: 'State', value: connectionState },
          { label: 'Signal', value: signalingState },
        ]}
      />
    </Card>
  );
};
