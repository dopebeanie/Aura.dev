export type Language = 'ru' | 'en';
export type Theme = 'dark' | 'light';
export type Localized<T = string> = Record<Language, T>;
export const l = <T,>(ru: T, en: T): Localized<T> => ({ ru, en });

export type CategoryId = 'aim' | 'combat' | 'player' | 'esp' | 'vehicle' | 'effects' | 'radar' | 'tracers' | 'world' | 'tools' | 'interface';
export type Feature = {
  id: string;
  category: CategoryId;
  title: Localized;
  summary: Localized;
  description: Localized;
  menuPath: string;
  controls: Localized<string[]>;
  limitations: Localized<string[]>;
  screenshotIds: string[];
  searchTerms: string[];
};
export type ScreenshotCategory = 'aim' | 'esp' | 'vehicle' | 'radar' | 'tracers' | 'scripts' | 'interface';
export type Screenshot = {
  id: string;
  category: ScreenshotCategory;
  title: Localized;
  caption: Localized;
  language: 'ru' | 'en';
  width: number;
  height: number;
};
