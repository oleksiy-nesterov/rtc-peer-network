import { Theme, ThemeProps } from '@radix-ui/themes';
import React, { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'radix-theme-appearance';

export const ThemeToggleContext = createContext<{
  appearance: ThemeProps['appearance'];
  toggle: () => void;
} | null>(null);

type ThemeToggleProviderProps = ThemeProps & {
  children: React.ReactNode;
};

export const ThemeToggleProvider = ({
  children,
  appearance,
  ...rest
}: ThemeToggleProviderProps) => {
  const [currentAppearance, setCurrentAppearance] = useState<ThemeProps['appearance']>(appearance);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      setCurrentAppearance(saved);
    }
  }, []);

  const toggle = () => {
    setCurrentAppearance((prev) => {
      const newAppearance = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem(STORAGE_KEY, newAppearance);
      return newAppearance;
    });
  };

  return (
    <ThemeToggleContext.Provider value={{ appearance: currentAppearance, toggle }}>
      <Theme appearance={currentAppearance} {...rest}>
        {children}
      </Theme>
    </ThemeToggleContext.Provider>
  );
};

export const useThemeToggle = () => {
  const context = useContext(ThemeToggleContext);
  if (!context) {
    throw new Error('useThemeToggle must be used inside ThemeToggleProvider');
  }
  return context;
};
