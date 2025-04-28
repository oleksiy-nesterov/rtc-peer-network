import { ThemeProps } from '@radix-ui/themes';
import React, { createContext, useState } from 'react';
import { SpinnerOverlay } from '../components/SpinnerOverlay';

export const SpinnerOverlayContext = createContext<{
  showSpinner: () => void;
  hideSpinner: () => void;
  isSpinnerShown: boolean;
} | null>(null);

type SpinnerOverlayProviderProps = ThemeProps & {
  children: React.ReactNode;
};

export const SpinnerOverlayProvider = ({ children }: SpinnerOverlayProviderProps) => {
  const [isSpinnerShown, setIsSpinnerShown] = useState(false);

  const showSpinner = () => setIsSpinnerShown(true);

  const hideSpinner = () => setIsSpinnerShown(false);

  return (
    <SpinnerOverlayContext.Provider value={{ showSpinner, hideSpinner, isSpinnerShown }}>
      {children}
      <SpinnerOverlay isShown={isSpinnerShown} />
    </SpinnerOverlayContext.Provider>
  );
};

export const useSpinnerOverlay = () => {
  const context = React.useContext(SpinnerOverlayContext);
  if (!context) {
    throw new Error('useSpinnerOverlay must be used within a SpinnerOverlayProvider');
  }
  return context;
};
