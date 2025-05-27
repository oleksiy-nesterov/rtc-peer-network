import { Button } from '@radix-ui/themes';

type FileButtonProps = {
  label?: string;
  accept?: string;
  onFile: (file: File) => void;
};

export const FileButton = (props: FileButtonProps) => {
  const { label = 'Select File', accept = '*.*' } = props;

  const select = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.multiple = false;
    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        props.onFile(file);
      }
    };
    input.click();
  };

  return (
    <Button onClick={select} type="button">
      {label}
    </Button>
  );
};
