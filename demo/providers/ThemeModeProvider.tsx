import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'theme-mode';

export type ThemeMode = 'dark' | 'light';

type ThemeModeProviderProps = {
  children: ReactNode;
  defaultTheme?: ThemeMode;
  storageKey?: string;
};

type ThemeModeProviderState = {
  mode?: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const initialState: ThemeModeProviderState = {
  mode: localStorage.getItem(STORAGE_KEY) as ThemeMode,
  setMode: () => null,
};

const getSystemThemeMode = (): ThemeMode => {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const ThemeModeProviderContext = createContext<ThemeModeProviderState>(initialState);

export const ThemeModeProvider = ({ children, defaultTheme, ...props }: ThemeModeProviderProps) => {
  const [mode, setMode] = useState<ThemeMode>(() => {
    return (localStorage.getItem(STORAGE_KEY) as ThemeMode) || defaultTheme || getSystemThemeMode();
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (!mode) {
      root.classList.add(getSystemThemeMode());
      return;
    }

    root.classList.add(mode);
  }, [mode]);

  const value = {
    mode,
    setMode: (theme: ThemeMode) => {
      localStorage.setItem(STORAGE_KEY, theme);
      setMode(theme);
    },
  };

  return (
    <ThemeModeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeModeProviderContext.Provider>
  );
};

export const useThemeMode = () => {
  const context = useContext(ThemeModeProviderContext);

  if (context === undefined)
    throw new Error('useThemeMode must be used within a ThemeModeProvider');

  return context;
};
