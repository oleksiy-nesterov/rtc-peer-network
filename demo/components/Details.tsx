import { ReactNode } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shadcn/ui/table';

type DetailsProps = {
  header?: ReactNode;
  items: Array<{ label: ReactNode; value: ReactNode }>;
};

export const Details = (props: DetailsProps) => {
  const { items, header } = props;

  return (
    <Table>
      {header ? (
        <TableHeader>
          <TableRow>
            <TableHead colSpan={2} className="font-bold">
              {header}
            </TableHead>
          </TableRow>
        </TableHeader>
      ) : null}
      <TableBody>
        {items.map((item, index) => {
          return (
            <TableRow key={typeof item.label === 'string' ? item.label : index}>
              <TableCell className="font-medium align-middle">{item.label}</TableCell>
              <TableCell className="text-right align-middle">
                <code>{item.value}</code>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
