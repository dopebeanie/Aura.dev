import { createContext, useContext } from 'react';
import type { Language, Theme } from './types';

export type WebsiteContext = {
  language: Language;
  theme: Theme;
  setLanguage: (value: Language) => void;
  toggleTheme: () => void;
  openScreenshot: (id: string, collection?: string[]) => void;
};

export const Website = createContext<WebsiteContext | null>(null);

export function useWebsite(): WebsiteContext {
  const context = useContext(Website);
  if (!context) throw new Error('Website context is missing');
  return context;
}
