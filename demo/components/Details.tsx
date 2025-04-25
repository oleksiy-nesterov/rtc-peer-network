import { DataList } from '@radix-ui/themes';
import { ReactNode } from 'react';

type DetailsProps = {
  minLabelWidth?: string;
  items: Array<{ label: string; value: ReactNode }>;
};

export const Details = (props: DetailsProps) => {
  const { items, minLabelWidth = '88px' } = props;

  return (
    <DataList.Root>
      {items.map((item) => {
        return (
          <DataList.Item key={item.label}>
            <DataList.Label minWidth={minLabelWidth}>{item.label}</DataList.Label>
            <DataList.Value>{item.value}</DataList.Value>
          </DataList.Item>
        );
      })}
    </DataList.Root>
  );
};
