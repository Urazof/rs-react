import { createContext } from 'react';

export type Theme = 'light' | 'dark';

export type ThemeValue = {
  theme: Theme;
  toggleTheme: () => void;
};

export const ThemeContext = createContext<ThemeValue | null>(null);
