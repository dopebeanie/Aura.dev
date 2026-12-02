import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useWebsite } from '../context';
import { copy } from '../data/copy';
import { asset, siteConfig } from '../config';
import { Brand } from './Brand';

export function FinalCTA() {
  const { language } = useWebsite();
  return <section className="final-cta container" aria-labelledby="cta-title"><div className="cta-emblem" aria-hidden="true"><img src={asset('media/aura.png')} width="256" height="256" alt="" loading="lazy" /></div><p className="eyebrow">{copy.ctaEyebrow[language]}</p><h2 id="cta-title">{copy.ctaTitle[language]}</h2><p>{copy.ctaBody[language]}</p><div className="cta-actions"><a className="button button-primary" href="#gallery">{copy.viewGallery[language]}<ArrowUpRight size={18} /></a><a className="button button-ghost" href="#installation">{copy.install[language]}<ArrowRight size={18} /></a>{siteConfig.repositoryUrl && <a className="text-link" href={siteConfig.repositoryUrl} target="_blank" rel="noreferrer">{copy.repository[language]}<ArrowUpRight size={16} /></a>}</div></section>;
}

export function Footer() {
  const { language } = useWebsite();
  return <footer className="site-footer"><div className="container"><div className="footer-top"><div><Brand /><p className="footer-tagline">{copy.footerTagline[language]}</p></div><nav aria-label={copy.documentation[language]}><a href={asset('docs/readme.html')}>{copy.documentation[language]}</a><a href={asset('docs/lua-api.html')}>{copy.luaApi[language]}</a><a href={asset('docs/materials.html')}>{copy.materials[language]}</a>{siteConfig.repositoryUrl && <a href={siteConfig.repositoryUrl} target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={12} /></a>}{siteConfig.supportUrl && <a href={siteConfig.supportUrl} target="_blank" rel="noreferrer">{copy.support[language]}<ArrowUpRight size={12} /></a>}</nav></div><p className="footer-rights">{copy.footerRights[language]}</p><div className="footer-bottom"><span>Aura.dev <span className="footer-separator">/</span> {copy.footerDate[language]}</span><span>{copy.footerPrivacy[language]}</span><a href="#top" aria-label={language === 'ru' ? 'Наверх' : 'Back to top'}>↑</a></div></div></footer>;
}
