import { Text, Card } from '@radix-ui/themes';

type ConnectionProps = {
  id: string;
  recipientId?: string;
};

export const Connection = (props: ConnectionProps) => {
  const { id, recipientId } = props;

  return (
    <Card size="2" variant="classic">
      <Text>{id}</Text>
    </Card>
  );
};
