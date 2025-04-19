import { useContext } from 'react';

import { ThemeToggleContext } from '../providers/ThemeToggleProvider';

export const useThemeToggle = () => {
  const context = useContext(ThemeToggleContext);
  if (!context) {
    throw new Error('useThemeToggle must be used inside ThemeToggleProvider');
  }
  return context;
};
