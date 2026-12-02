import { Check, Move, Palette, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useWebsite } from '../context';
import { copy } from '../data/copy';
import { getScreenshot } from '../data/gallery';
import { ScreenshotMedia } from './ScreenshotMedia';

const ids = ['menu-night-ru', 'menu-day', 'menu-800x600-ru'];
const icons = [Palette, Move, SlidersHorizontal];

export function InterfaceShowcase() {
  const { language } = useWebsite();
  const [selected, setSelected] = useState(0);
  const screenshot = getScreenshot(ids[selected]);

  return <section id="interface" className="section interface-section" aria-labelledby="interface-title"><div className="container">
    <div className="interface-intro"><div><p className="eyebrow">{copy.interfaceEyebrow[language]}</p><h2 id="interface-title">{copy.interfaceTitle[language]}</h2></div><p className="section-description">{copy.interfaceBody[language]}</p></div>
    <div className="interface-toolbar"><div className="segmented-control" role="group" aria-label={language === 'ru' ? 'Варианты интерфейса продукта' : 'Product interface views'}>{ids.map((id, index) => <button key={id} onClick={() => setSelected(index)} aria-pressed={selected === index}>{selected === index && <Check size={14} />}{copy.interfaceTabs[language][index]}</button>)}</div><span className="micro-label">{screenshot.width} × {screenshot.height}</span></div>
    <figure className={`interface-figure ${selected === 2 ? 'compact-figure' : ''}`}><ScreenshotMedia key={screenshot.id} item={screenshot} sizes="(min-width: 1440px) 1248px, (min-width: 768px) 88vw, 100vw" collection={ids} />
      <figcaption>{screenshot.caption[language]} <span>{copy.stillNote[language]}</span></figcaption></figure>
    <div className="interface-benefits">{copy.interfaceNotes[language].map((text, index) => { const Icon = icons[index]; return <div key={index}><Icon size={21} strokeWidth={1.5} /><p>{text}</p></div>; })}</div>
  </div></section>;
}
