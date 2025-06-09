import { Center } from './Center';
import { Spinner } from './Spinner';

type SpinnerOverlayProps = {
  isShown?: boolean;
};

export const SpinnerOverlay = ({ isShown }: SpinnerOverlayProps) => {
  return isShown ? (
    <Center isFullSize className="fixed top-0 left-0 bg-[var(--color-background-alpha)]">
      <Spinner />
    </Center>
  ) : null;
};
