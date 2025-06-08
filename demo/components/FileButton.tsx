import { useCallback } from 'react';
import { Button } from '@/shadcn/ui/button';

type FileButtonProps = {
  label?: string;
  accept?: string;
  onFile: (file: File) => void;
};

export const FileButton = (props: FileButtonProps) => {
  const { label = 'Select File', accept = '*.*', onFile } = props;

  const select = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.multiple = false;
    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        onFile(file);
      }
    };
    input.click();
  }, [accept, onFile]);

  return (
    <Button onClick={select} type="button">
      {label}
    </Button>
  );
};
