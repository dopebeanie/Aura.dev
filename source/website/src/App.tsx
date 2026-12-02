import { ArrowLeft } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Website } from './context';
import { asset } from './config';
import { copy, faq } from './data/copy';
import { screenshots } from './data/gallery';
import { readPreference, savePreference } from './lib/preferences';
import type { CategoryId, Language, Theme } from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Overview } from './components/Overview';
import { InterfaceShowcase } from './components/InterfaceShowcase';
import { FeatureCatalog } from './components/FeatureCatalog';
import { ScreenshotGallery } from './components/ScreenshotGallery';
import { Lightbox } from './components/Lightbox';
import type { ViewerState } from './components/Lightbox';
import { InstallGuide } from './components/InstallGuide';
import { Verification } from './components/Verification';
import { FAQ } from './components/FAQ';
import { FinalCTA, Footer } from './components/Footer';
import { Access } from './components/Access';
import { AccountEndpoint } from './lib/account-endpoint';

export function App({ initialLanguage = 'ru', notFound = false }: { initialLanguage?: Language; notFound?: boolean }) {
  const [language, updateLanguage] = useState<Language>(initialLanguage);
  const [theme, setTheme] = useState<Theme>('dark');
  const [viewer, setViewer] = useState<ViewerState | null>(null);
  const [category, setCategory] = useState<CategoryId | 'all'>('all');

  const setLanguage = useCallback((value: Language) => {
    updateLanguage(value);
    savePreference('language', value);
    if (!notFound) window.history.pushState({}, '', `${asset(value === 'en' ? 'en/' : '')}${window.location.hash}`);
  }, [notFound]);

  const openScreenshot = useCallback((id: string, collection?: string[]) => {
    const ids = collection || screenshots.map(item => item.id);
    setViewer({ ids, index: Math.max(0, ids.indexOf(id)) });
  }, []);

  useEffect(() => {
    const savedTheme = readPreference('theme');
    if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme);
    const savedLanguage = readPreference('language');
    if (!notFound && initialLanguage === 'ru' && savedLanguage === 'en') {
      updateLanguage('en');
      window.history.replaceState({}, '', `${asset('en/')}${window.location.hash}`);
    }
    const handleHistory = () => {
      const current = window.location.pathname.replace(/\/+$/, '').endsWith('/en') ? 'en' : 'ru';
      updateLanguage(current);
      savePreference('language', current);
    };
    window.addEventListener('popstate', handleHistory);
    return () => window.removeEventListener('popstate', handleHistory);
  }, [initialLanguage, notFound]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'ru' ? 'Aura.dev — твой стиль. Твой San Andreas.' : 'Aura.dev — your style. Your San Andreas.';
    const description = language === 'ru' ? 'Aura.dev — ASI-чит для GTA: San Andreas / SA-MP. Изучи прицеливание, ESP, визуальные эффекты, реальные снимки меню и руководство по установке.' : 'Aura.dev is an ASI cheat for GTA: San Andreas / SA-MP. Explore aiming, ESP, visual effects, real menu screenshots and the installation guide.';
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', language === 'ru' ? 'ru_RU' : 'en_US');
  }, [language]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0e0e11' : '#f6f4f3');
    savePreference('theme', theme);
  }, [theme]);

  useEffect(() => {
    const openAnswer = () => {
      const id = window.location.hash.slice(1);
      if (!faq.some(item => `faq-${item.id}` === id)) return;
      const element = document.getElementById(id);
      if (element instanceof HTMLDetailsElement) element.open = true;
    };
    openAnswer();
    window.addEventListener('hashchange', openAnswer);
    return () => window.removeEventListener('hashchange', openAnswer);
  }, []);

  return <Website.Provider value={{ language, theme, setLanguage, toggleTheme: () => setTheme(value => value === 'dark' ? 'light' : 'dark'), openScreenshot }}><AccountEndpoint>
    <div id="top" /><a className="skip-link" href="#main">{copy.skip[language]}</a><Header notFound={notFound} />
    {notFound ? <main id="main" className="not-found container"><span className="eyebrow">404 / AURA.DEV</span><h1>{copy.notFound[language]}</h1><p>{copy.notFoundBody[language]}</p><a className="button button-primary" href={asset(language === 'en' ? 'en/' : '')}><ArrowLeft size={18} />{copy.goHome[language]}</a></main> : <main id="main"><Hero /><Overview selectCategory={setCategory} /><InterfaceShowcase /><FeatureCatalog category={category} setCategory={setCategory} /><ScreenshotGallery /><Access /><InstallGuide /><Verification /><FAQ /><FinalCTA /></main>}
    <Footer /><Lightbox viewer={viewer} setViewer={setViewer} />
  </AccountEndpoint></Website.Provider>;
}
