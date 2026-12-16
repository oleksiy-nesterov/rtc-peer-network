import { MoonIcon, SunIcon } from 'lucide-react';
import * as React from 'react';
import { useThemeMode } from '../providers/ThemeModeProvider';
import { Button } from '@/shadcn/ui/button';

export const ThemeModeSwitcher = () => {
  const { mode, setMode } = useThemeMode();

  const toggle = () => {
    setMode(mode === 'light' ? 'dark' : 'light');
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-11 rounded-full sm:size-9"
      aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggle}
    >
      {mode === 'dark' ? <MoonIcon /> : <SunIcon />}
    </Button>
  );
};
