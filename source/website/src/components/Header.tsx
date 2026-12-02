import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { useWebsite } from '../context';
import { asset } from '../config';
import { useAccountUrl } from '../lib/account-endpoint';
import { copy } from '../data/copy';
import { Brand } from './Brand';
import { Modal } from './Modal';

const sections = ['catalog', 'interface', 'installation', 'faq'];

export function Header({ notFound = false }: { notFound?: boolean }) {
  const { language, theme, setLanguage, toggleTheme } = useWebsite();
  const accountUrl = useAccountUrl();
  const [menuOpen, setMenuOpen] = useState(false);
  const home = asset(language === 'en' ? 'en/' : '');
  const nav = (mobile = false) => <nav aria-label={language === 'ru' ? 'Основная навигация' : 'Main navigation'}>
    {sections.map((section, index) => <a key={section} href={notFound ? `${home}#${section}` : `#${section}`} onClick={() => { if (mobile) setMenuOpen(false); }}>{copy.nav[language][index]}</a>)}
  </nav>;

  const controls = <>
    <div className="language-switch" role="group" aria-label={copy.language[language]}>
      {(['ru', 'en'] as const).map(value => <a key={value} href={asset(value === 'en' ? 'en/' : '')}
        hrefLang={value} lang={value} aria-label={value === 'ru' ? 'RU — Русский' : 'EN — English'} aria-current={language === value ? 'true' : undefined}
        onClick={event => { event.preventDefault(); setLanguage(value); }}>{value.toUpperCase()}</a>)}
    </div>
    <button className="icon-button theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? copy.themeLight[language] : copy.themeDark[language]}>
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  </>;

  return <header className="site-header">
    <div className="header-inner container">
        <Brand href={home} />
      <div className="desktop-nav">{nav()}</div>
      <div className="header-actions">{controls}
        <a className="button button-small header-cta" href={accountUrl || (notFound ? `${home}#access` : '#access')}>
          {language === 'ru' ? 'Личный кабинет' : 'Account'}<ArrowUpRight size={15} />
        </a>
        <button className="icon-button mobile-menu-toggle" onClick={() => setMenuOpen(true)} aria-label={copy.openMenu[language]} aria-expanded={menuOpen} aria-controls="mobile-navigation"><Menu size={22} /></button>
      </div>
    </div>
    <Modal open={menuOpen} onClose={() => setMenuOpen(false)} label={copy.openMenu[language]} className="mobile-navigation-modal">
      <div id="mobile-navigation" className="mobile-navigation-inner">
        <div className="mobile-navigation-top"><Brand linked={false} /><button className="icon-button" onClick={() => setMenuOpen(false)} aria-label={copy.closeMenu[language]}><X /></button></div>
        {nav(true)}
        <a className="button button-primary" href={accountUrl || (notFound ? `${home}#access` : '#access')} onClick={() => setMenuOpen(false)}>{language === 'ru' ? 'Войти / Регистрация' : 'Sign in / Register'}<ArrowUpRight size={18} /></a>
        <p className="small muted">Windows · x86 · DirectX 9</p>
      </div>
    </Modal>
  </header>;
}
