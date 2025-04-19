import { Text, Card } from '@radix-ui/themes';
import React from 'react';

type ConnectionProps = {
  id?: string;
  isConnected?: boolean;
  isInitiator?: boolean;
  signal?: string;
};

export const Connection = (props: ConnectionProps) => {
  const { id, isConnected, isInitiator, signal } = props;

  return (
    <Card size="2" variant="classic">
      <Text>Peer info...</Text>
    </Card>
  );
};
