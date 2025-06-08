import { Spinner } from './Spinner';

type SpinnerOverlayProps = {
  isShown?: boolean;
};

export const SpinnerOverlay = ({ isShown }: SpinnerOverlayProps) => {
  return isShown ? (
    <div className="fixed flex justify-center items-center top-0 left-0 w-[100dvw] h-[100dvh] bg-[var(--color-background-alpha)]">
      <Spinner />
    </div>
  ) : null;
};
