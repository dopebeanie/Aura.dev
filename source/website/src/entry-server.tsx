import { renderToString } from 'react-dom/server';
import { App } from './App';
import { siteConfig } from './config';
import type { Language } from './types';

export function render(language: Language, notFound = false) { return renderToString(<App initialLanguage={language} notFound={notFound} />); }
export { siteConfig };
