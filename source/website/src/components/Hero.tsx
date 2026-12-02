import { ArrowDown, ArrowRight, ArrowUpRight, Monitor } from 'lucide-react';
import { useWebsite } from '../context';
import { copy } from '../data/copy';
import { getScreenshot } from '../data/gallery';
import { screenshots } from '../data/gallery';
import { siteConfig } from '../config';
import { ScreenshotMedia } from './ScreenshotMedia';

export function Hero() {
  const { language, theme } = useWebsite();
  const screenshot = getScreenshot(theme === 'dark' ? 'menu-night-ru' : 'menu-day');
  return <section className="hero container" aria-labelledby="hero-title">
    <div className="hero-glow" aria-hidden="true" />
    <div className="hero-copy">
      <p className="eyebrow hero-eyebrow"><span className="accent-dash" />{copy.heroEyebrow[language]}</p>
      <h1 id="hero-title">{copy.heroLine1[language]}<br /><span>{copy.heroLine2[language]}</span></h1>
      <p className="hero-description">{copy.heroDescription[language]}</p>
      <div className="hero-actions"><a className="button button-primary" href="#catalog">{copy.explore[language]}<ArrowUpRight size={19} /></a>
        <a className="button button-ghost" href="#access">{language === 'ru' ? 'Получить доступ' : 'Get access'}<ArrowRight size={18} /></a>
        {siteConfig.repositoryUrl && <a className="text-link" href={siteConfig.repositoryUrl} target="_blank" rel="noreferrer">{copy.repository[language]}<ArrowUpRight size={15} /></a>}
      </div>
      <ul className="product-specs" aria-label={copy.productParams[language]}><li><Monitor size={14} />Windows</li><li>x86</li><li>DirectX 9</li><li>RU / EN</li></ul>
    </div>
    <figure className="hero-product">
      <div className="product-frame-top"><span><span className="status-mark" />{copy.heroTag[language]}</span><span>01 / {String(screenshots.length).padStart(2, '0')}<span className="frame-rule" /></span></div>
      <div className="hero-image-frame"><ScreenshotMedia key={screenshot.id} item={screenshot} priority sizes="(min-width: 1440px) 1248px, (min-width: 768px) 88vw, 100vw" /></div>
      <figcaption className="hero-caption"><span>{copy.screenshotOrigin[language]}</span><span className="language-caption">{(screenshot.language === 'ru' ? copy.screenshotRu : copy.screenshotEn)[language]}<span className="caption-separator">/</span>{screenshot.width} × {screenshot.height}</span></figcaption>
    </figure>
    <a className="scroll-hint" href="#possibilities"><span>{copy.scrollHint[language]}</span><ArrowDown size={16} /></a>
  </section>;
}
