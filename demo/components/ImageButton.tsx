import { ImageIcon } from 'lucide-react';
import { useCallback } from 'react';
import { convertImageToWebP } from '../utils/images';
import { Button } from '@/shadcn/ui/button';

type ImageButtonProps = {
  label?: string;
  onImage: (image: File) => void;
};

export const ImageButton = (props: ImageButtonProps) => {
  const { label = 'Select Image', onImage } = props;

  const select = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.png,.jpg,.jpeg,.gif,.bmp,.webp,.svg';
    input.multiple = false;
    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        convertImageToWebP(file).then((image) => onImage(image));
      }
    };
    input.click();
  }, [onImage]);

  return (
    <Button
      onClick={select}
      type="button"
      aria-label={label}
      className="min-h-11 min-w-11 px-2 sm:min-h-9 sm:px-4"
    >
      <ImageIcon className="sm:hidden" />
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );
};
